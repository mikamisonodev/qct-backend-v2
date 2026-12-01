import { InjectQueue } from "@nestjs/bullmq";
import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Queue } from "bullmq";
import crypto from "crypto";
import { and, eq, sql } from "drizzle-orm";
import { EventEmitter } from "events";

import { AssetsService } from "@/common/index.js";
import { DatabaseProviderKey, Language, Status } from "@/constants.js";
import { LanguageEnum, poi as poiTable } from "@/db/schemas/index.js";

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

    public async getAll(take: number, skip: number, ownerId?: string) {
        return this.db.poi.findMany({
            where: ownerId ? { ownerId } : { isActive: true },
            take,
            skip,
            select: {
                id: true,
                name: true,
                activationRequest: !!ownerId,
                description: true,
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

    public async getNearby(lat: number, lng: number, radius: number, take: number, skip: number) {
        return this.db.poi.findMany({
            where: and(
                eq(poiTable.isActive, true),
                sql`ST_DWithin(${poiTable.location}::geography, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, ${radius})`,
            ),
            take,
            skip,
            select: {
                id: true,
                name: true,
                description: true,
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

    public async getById(id: string, ownerId?: string) {
        const whereClause = ownerId ? { ownerId } : { isActive: true };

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
                    },
                },
            },
        });
    }

    public async create(ownerId: string, data: CreatePoiDto, images: Express.Multer.File[]) {
        const nearbyPoiExists = await this.db.poi.exists({
            where: sql`ST_DWithin(${poiTable.location}::geography, ST_SetSRID(ST_MakePoint(${data.longitude}, ${data.latitude}), 4326)::geography, 20)`,
        });

        if (nearbyPoiExists) {
            throw new ConflictException("A POI already exists within 20 meters of this location");
        }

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

    public async recordVisit(id: string) {
        const recordedAt = new Date();
        recordedAt.setMinutes(0, 0, 0);

        return this.db.transaction(async tx => {
            const poi = await tx.poi.update({
                where: { id, isActive: true },
                data: { visitCount: { increment: 1 } },
                select: { visitCount: true },
            });

            if (!poi) {
                throw new NotFoundException("POI not found");
            }

            await tx.poiVisit.upsert({
                where: { poiId: id, recordedAt },
                create: { poiId: id, recordedAt, count: 1 },
                update: { count: { increment: 1 } },
            });

            return { count: poi.visitCount };
        });
    }

    public async recordListen(id: string, language: Language) {
        const recordedAt = new Date();
        recordedAt.setMinutes(0, 0, 0);

        return this.db.transaction(async tx => {
            const poiExists = await tx.poi.exists({
                where: { id, isActive: true },
            });

            if (!poiExists) {
                throw new NotFoundException("POI not found");
            }

            const localization = await tx.poiLocalization.update({
                where: { poiId: id, language },
                data: { listenCount: { increment: 1 } },
                select: { listenCount: true },
            });

            if (!localization) {
                throw new NotFoundException("POI localization not found");
            }

            await tx.poiLocalizationListen.upsert({
                where: { poiId: id, language, recordedAt },
                create: { poiId: id, language, recordedAt, count: 1 },
                update: { count: { increment: 1 } },
            });

            return { count: localization.listenCount };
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
