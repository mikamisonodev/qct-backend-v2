import { InjectQueue } from "@nestjs/bullmq";
import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Queue } from "bullmq";
import crypto from "crypto";
import { EventEmitter } from "events";

import { AssetsService } from "@/common/index.js";
import { DatabaseProviderKey, Status } from "@/constants.js";
import { LanguageEnum } from "@/db/schemas/index.js";

import { CreatePoiDto, UpdatePoiDto } from "./dto/index.js";

@Injectable()
export class PoiService extends EventEmitter {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        @InjectQueue("poi-translation") private readonly queue: Queue,
        private readonly assetsService: AssetsService,
    ) {
        super({ captureRejections: true });
    }

    private async uploadImages(images: Express.Multer.File[]): Promise<string[]> {
        if (images.length === 0) {
            return [];
        }

        const imageHashes: string[] = [];

        for (const image of images) {
            const hash = crypto.createHash("sha256").update(image.buffer).digest("hex");
            await this.assetsService.upload(image.buffer, image.mimetype, `poi/${hash}`);

            imageHashes.push(hash);
        }

        return imageHashes;
    }

    public async getAll(take: number, skip: number, onlyActive = false, ownerId?: string) {
        const whereClause: { ownerId?: string; isActive?: boolean } = {};

        if (ownerId) {
            whereClause["ownerId"] = ownerId;
        }

        if (onlyActive) {
            whereClause["isActive"] = true;
        }

        return this.db.poi.findMany({
            where: whereClause,
            take,
            skip,
            select: {
                id: true,
                name: true,
                activationRequest: !!ownerId,
                isActive: !!ownerId,
                audioStatus: !!ownerId,
                createdAt: !!ownerId,
                updatedAt: !!ownerId,
                images: true,
                menu: {
                    select: {
                        id: true,
                        name: true,
                        address: true,
                        visitCount: true,
                    },
                },
                visitCount: true,
                location: true,
                audioPriority: true,
                geofenceRadius: true,
            },
        });
    }

    public async getById(id: string, onlyActive = false, ownerId?: string) {
        const whereClause: { ownerId?: string; isActive?: boolean } = {};

        if (ownerId) {
            whereClause["ownerId"] = ownerId;
        }

        if (onlyActive) {
            whereClause["isActive"] = true;
        }

        return this.db.poi.findFirst({
            where: { id, ...whereClause },
            select: {
                id: true,
                name: true,
                activationRequest: !!ownerId,
                isActive: !!ownerId,
                audioStatus: !!ownerId,
                createdAt: !!ownerId,
                updatedAt: !!ownerId,
                images: true,
                menu: {
                    select: {
                        id: true,
                        name: true,
                        address: true,
                        visitCount: true,
                    },
                },
                visitCount: true,
                location: true,
                audioPriority: true,
                geofenceRadius: true,
                localizations: {
                    select: {
                        language: true,
                        description: true,
                        audioPath: true,
                        listenCount: true,
                        visitCount: true,
                    },
                },
            },
        });
    }

    public async create(ownerId: string, data: CreatePoiDto, images: Express.Multer.File[]) {
        const imageHashes = await this.uploadImages(images);

        const poi = await this.db.poi.create({
            data: {
                ownerId,
                name: data.name,
                description: data.description,
                menuId: data.menuId,
                location: { x: data.longitude, y: data.latitude },
                geofenceRadius: data.geofenceRadius,
                audioPriority: data.audioPriority,
                images: imageHashes,
            },
        });

        await this.queue.add("menu-translation", {
            poiId: poi.id,
            description: data.description,
            ownerId,
        });

        return poi;
    }

    public async activationRequest(ownerId: string, id: string) {
        return this.db.transaction(async tx => {
            const poi = await tx.poi.update({
                where: { id, ownerId, activationRequest: false, isActive: false },
                data: { activationRequest: true },
                select: { id: true },
            });

            if (!poi) {
                throw new NotFoundException();
            }

            return tx.poiSubmission.create({
                data: { ownerId, poiId: poi.id },
                select: { id: true },
            });
        });
    }

    public async update(
        ownerId: string,
        id: string,
        data: UpdatePoiDto,
        images: Express.Multer.File[],
    ) {
        const poi = await this.db.poi.findUnique({
            where: { id, ownerId },
            select: { images: true },
        });

        if (!poi) {
            throw new NotFoundException();
        }

        const imageHashes = await this.uploadImages(images);
        poi.images.push(...imageHashes);

        if (data.removeImages) {
            await this.assetsService.deleteMany(data.removeImages.map(image => `poi/${image}`));
            poi.images = poi.images.filter(image => !data.removeImages!.includes(image));
        }

        if (data.description) {
            await this.queue.add("menu-translation", {
                poiId: id,
                description: data.description,
                ownerId,
            });
        }

        return this.db.poi.update({
            where: { id, ownerId },
            data: {
                name: data.name,
                description: data.description,
                menuId: data.menuId,
                location:
                    data.latitude && data.longitude
                        ? { x: data.longitude, y: data.latitude }
                        : undefined,
                geofenceRadius: data.geofenceRadius,
                audioPriority: data.audioPriority,
                images: poi.images,
                audioStatus: data.description ? Status.Processing : undefined,
                activationRequest: false,
                isActive: false,
            },
        });
    }

    public async delete(ownerId: string, id: string) {
        const poi = await this.db.poi.delete({
            where: { id, ownerId },
        });

        if (!poi) {
            throw new NotFoundException();
        }

        const deleteAssets: string[] = LanguageEnum.enumValues.map(lang => `poi/${id}/${lang}.mp3`);
        if (poi.images.length > 0) {
            deleteAssets.push(...poi.images.map(image => `poi/${image}`));
        }

        await this.assetsService.deleteMany(deleteAssets);

        return poi;
    }
}
