import { InjectQueue } from "@nestjs/bullmq";
import { Inject, Injectable } from "@nestjs/common";
import type { Queue } from "bullmq";
import crypto from "crypto";
import { and, eq, sql } from "drizzle-orm";
import { EventEmitter } from "events";
import { fromEvent, merge } from "rxjs";

import { AssetsService } from "@/common/index.js";
import { DatabaseProviderKey } from "@/constants.js";
import { poi, poiMenu } from "@/db/schemas/index.js";
import { AudioService } from "@/modules/_old/audio/audio.service.js";

import { CreatePoiDto, UpdatePoiDto } from "./dto/index.js";

@Injectable()
export class PoiService extends EventEmitter {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        @InjectQueue("poi-image-upload") private readonly imageQueue: Queue,
        private readonly audioService: AudioService,
        private readonly assetsService: AssetsService,
    ) {
        super({ captureRejections: true });
    }

    public getAll(limit: number, offset: number) {
        return this.db.query.poi.findMany({
            where: { isActive: true },
            limit,
            offset,
            columns: {
                id: true,
                name: true,
                images: true,
                location: true,
                createdAt: true,
                description: true,
                geofenceRadius: true,
            },
        });
    }

    public getById(id: string) {
        return this.db.query.poi.findFirst({
            where: { id, isActive: true },
            columns: {
                id: true,
                name: true,
                images: true,
                location: true,
                createdAt: true,
                description: true,
                geofenceRadius: true,
            },
            with: {
                localizations: {
                    columns: {
                        audioPath: true,
                        description: true,
                        language: true,
                    },
                },
            },
        });
    }

    public async getNearby(lat: number, lng: number, radius: number) {
        const result = await this.db
            .select({
                id: poi.id,
                name: poi.name,
                description: poi.description,
                location: poi.location,
                images: poi.images,
                createdAt: poi.createdAt,
                geofenceRadius: poi.geofenceRadius,
                menu: {
                    id: poiMenu.id,
                    name: poiMenu.name,
                    image: poiMenu.image,
                    description: poiMenu.description,
                    address: poiMenu.address,
                },
            })
            .from(poi)
            .where(
                and(
                    sql`ST_DWithin(${poi.location}, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326), ${radius})`,
                    eq(poi.isActive, true),
                ),
            )
            .innerJoin(poiMenu, eq(poi.menuId, poiMenu.id));

        return result;
    }

    public getPoisFromOwner(ownerId: string, limit: number, offset: number) {
        return this.db.query.poi.findMany({
            where: { ownerId },
            limit,
            offset,
            columns: {
                id: true,
                name: true,
                images: true,
                description: true,
                location: true,
                createdAt: true,
                audioPriority: true,
                activationRequest: true,
                audioStatus: true,
                isActive: true,
                updatedAt: true,
                geofenceRadius: true,
            },
        });
    }

    public getPoiFromOwnerById(ownerId: string, id: string) {
        return this.db.query.poi.findFirst({
            where: { id, ownerId },
            columns: {
                id: true,
                name: true,
                description: true,
                images: true,
                location: true,
                createdAt: true,
                audioPriority: true,
                activationRequest: true,
                audioStatus: true,
                isActive: true,
                updatedAt: true,
                geofenceRadius: true,
            },
            with: {
                localizations: {
                    columns: {
                        audioPath: true,
                        description: true,
                        language: true,
                    },
                },
                menu: {
                    columns: {
                        id: true,
                        name: true,
                        image: true,
                    },
                },
            },
        });
    }

    public async create(ownerId: string, data: CreatePoiDto, images: Express.Multer.File[] = []) {
        const [result] = await this.db
            .insert(poi)
            .values({
                name: data.name,
                location: { x: data.longitude, y: data.latitude },
                geofenceRadius: data.geofenceRadius,
                audioPriority: data.audioPriority,
                description: data.description,
                menuId: data.menuId,
                ownerId,
            })
            .returning({
                id: poi.id,
                name: poi.name,
                description: poi.description,
                location: poi.location,
                geofenceRadius: poi.geofenceRadius,
            });

        await this.audioService.processAudio(result.id, ownerId, data.description);
        await this.enqueueImageUploads(result.id, images);

        return result;
    }

    public async enqueueImageUploads(poiId: string, files: Express.Multer.File[] = []) {
        const images = files.map(file => {
            const extension = file.mimetype === "image/png" ? "png" : "jpg";
            const hash = crypto.createHash("sha256").update(file.buffer).digest("hex");

            return {
                key: `poi/${poiId}/${hash}.${extension}`,
                contentType: file.mimetype,
                data: file.buffer.toString("base64"),
            };
        });

        await Promise.all(
            images.map(image =>
                this.imageQueue.add(
                    "upload-poi-image",
                    { poiId, image },
                    { attempts: 3, backoff: { type: "exponential", delay: 1000 } },
                ),
            ),
        );

        return images.map(image => image.key);
    }

    public async update(
        id: string,
        ownerId: string,
        data: UpdatePoiDto,
        files: Express.Multer.File[] = [],
    ) {
        const addedImages = await this.enqueueImageUploads(id, files);
        const existingPoi = await this.db.query.poi.findFirst({
            where: { id, ownerId },
            columns: { images: true },
        });
        if (!existingPoi) return;

        const removedImages = data.removedImages ?? [];
        const result = await this.db
            .update(poi)
            .set({
                name: data.name,
                location:
                    data.latitude && data.longitude
                        ? { x: data.longitude, y: data.latitude }
                        : undefined,
                audioPriority: data.audioPriority,
                geofenceRadius: data.geofenceRadius,
                description: data.description,
                menuId: data.menuId,
                images: [
                    ...existingPoi.images.filter(image => !removedImages.includes(image)),
                    ...addedImages,
                ],
            })
            .where(and(eq(poi.id, id), eq(poi.ownerId, ownerId)))
            .returning({
                id: poi.id,
                name: poi.name,
                description: poi.description,
                location: poi.location,
                geofenceRadius: poi.geofenceRadius,
            });

        if (!result.length) return;

        if (removedImages.length) await this.assetsService.deleteMany(removedImages);

        const [poiUpdated] = result;

        if (data.description) {
            await this.audioService.processAudio(poiUpdated.id, ownerId, data.description);
        }

        return poiUpdated;
    }

    public async delete(id: string, ownerId: string) {
        const result = await this.db
            .delete(poi)
            .where(and(eq(poi.id, id), eq(poi.ownerId, ownerId)))
            .returning({ id: poi.id });

        return result.at(0);
    }

    public getPoiTranslationTaskStream(ownerId: string) {
        const $progress = fromEvent(this, `task:${ownerId}:progress`);
        const $completed = fromEvent(this, `task:${ownerId}:completed`);
        const $failed = fromEvent(this, `task:${ownerId}:failed`);

        return merge($progress, $completed, $failed);
    }
}
