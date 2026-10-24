import { Inject, Injectable } from "@nestjs/common";
import { and, eq } from "drizzle-orm";
import { EventEmitter } from "events";
import { fromEvent, merge } from "rxjs";

import { DatabaseProviderKey } from "@/constants.js";
import { poi } from "@/db/schemas/index.js";

import { CreatePoiDto, UpdatePoiDto } from "./dto/index.js";

type GetOptions = {
    checkActive?: boolean;
    detail?: boolean;
};

@Injectable()
export class PoiService extends EventEmitter {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {
        super({ captureRejections: true });
    }

    public getAll(options: GetOptions = {}) {
        return this.db.query.poi.findMany({
            where: options.checkActive ? { isActive: true } : undefined,
            columns: {
                id: true,
                name: true,
                images: true,
                location: true,
                createdAt: true,
                description: true,
                audioPriority: options.detail,
                activationRequest: options.detail,
                audioStatus: options.detail,
                isActive: options.detail,
                updatedAt: options.detail,
            },
        });
    }

    public getById(id: string, options: GetOptions = {}) {
        const withColumns: Record<string, unknown> = {
            localizations: {
                columns: {
                    audioPath: true,
                    description: true,
                    language: true,
                },
            },
        };

        if (options.detail) {
            withColumns.owner = {
                columns: {
                    id: true,
                    name: true,
                    image: true,
                },
            };

            withColumns.menu = {
                columns: {
                    name: true,
                    id: true,
                },
            };
        }

        return this.db.query.poi.findFirst({
            where: options.checkActive ? { id, isActive: true } : { id },
            columns: {
                id: true,
                name: true,
                images: true,
                location: true,
                createdAt: true,
                description: true,
                activationRequest: options.detail,
                audioStatus: options.detail,
                isActive: options.detail,
                updatedAt: options.detail,
            },
            with: withColumns,
        });
    }

    public getPoisFromOwner(ownerId: string) {
        return this.db.query.poi.findMany({
            where: { ownerId },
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

    public async create(ownerId: string, data: CreatePoiDto) {
        const [result] = await this.db
            .insert(poi)
            .values({
                name: data.name,
                location: { x: data.location[0], y: data.location[1] },
                description: data.description,
                menuId: data.menuId,
                ownerId,
            })
            .returning({
                id: poi.id,
                name: poi.name,
                description: poi.description,
                location: poi.location,
            });

        return result;
    }

    public async update(id: string, ownerId: string, data: UpdatePoiDto) {
        const result = await this.db
            .update(poi)
            .set({
                name: data.name,
                location: data.location ? { x: data.location[0], y: data.location[1] } : undefined,
                audioPriority: data.audioPriority,
                description: data.description,
                menuId: data.menuId,
            })
            .where(and(eq(poi.id, id), eq(poi.ownerId, ownerId)))
            .returning({
                id: poi.id,
                name: poi.name,
                description: poi.description,
                location: poi.location,
            });

        return result.at(0);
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
