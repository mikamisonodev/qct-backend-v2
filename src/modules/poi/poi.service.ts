import { Inject, Injectable } from "@nestjs/common";
import { and, eq } from "drizzle-orm";

import { DatabaseProviderKey } from "@/constants.js";
import { poi } from "@/db/schemas/index.js";

import { CreatePoiDto, UpdatePoiDto } from "./dto/index.js";

type GetOptions = {
    checkActive?: boolean;
    detail?: boolean;
};

@Injectable()
export class PoiService {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {}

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
                location: poi.location,
            });

        return result;
    }

    public async update(id: string, data: UpdatePoiDto, ownerId?: string) {
        const whereCondition = ownerId
            ? and(eq(poi.id, id), eq(poi.ownerId, ownerId))
            : eq(poi.id, id);

        return this.db
            .update(poi)
            .set({
                name: data.name,
                location: data.location ? { x: data.location[0], y: data.location[1] } : undefined,
                audioPriority: data.audioPriority,
                description: data.description,
                menuId: data.menuId,
            })
            .where(whereCondition)
            .returning({
                id: poi.id,
                name: poi.name,
                location: poi.location,
            });
    }

    public async delete(id: string, ownerId?: string) {
        const whereCondition = ownerId
            ? and(eq(poi.id, id), eq(poi.ownerId, ownerId))
            : eq(poi.id, id);

        return this.db.delete(poi).where(whereCondition).returning({
            id: poi.id,
        });
    }
}
