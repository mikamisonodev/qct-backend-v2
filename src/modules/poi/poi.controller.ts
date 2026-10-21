import { Controller, Get, Inject, NotFoundException, Param, Query } from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";
import { and, eq, sql } from "drizzle-orm";

import { DatabaseProviderKey } from "@/constants.js";
import { poi } from "@/db/schemas/index.js";

@Controller("poi")
export class PoiController {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {}

    @Get()
    @AllowAnonymous()
    public async getAllActive() {
        return this.db.query.poi.findMany({
            where: { isActive: true },
            columns: {
                id: true,
                name: true,
                images: true,
                locations: true,
                createdAt: true,
            },
        });
    }

    @AllowAnonymous()
    @Get("nearby")
    public async getNearby(
        @Query("lat") lat: number,
        @Query("lng") lng: number,
        @Query("radius") radius: number,
    ) {
        const pois = await this.db
            .select({
                id: poi.id,
                name: poi.name,
                images: poi.images,
                location: poi.location,
                createdAt: poi.createdAt,
            })
            .from(poi)
            .where(
                and(
                    eq(poi.isActive, true),
                    sql`ST_DWithin(${poi.location}, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326), ${radius})`,
                ),
            );

        return pois;
    }

    @AllowAnonymous()
    @Get(":id")
    public async getById(@Param("id") id: string) {
        const result = await this.db.query.poi.findFirst({
            where: { id, isActive: true },
            columns: {
                id: true,
                name: true,
                images: true,
                locations: true,
                createdAt: true,
            },
            with: {
                localizations: {
                    columns: {
                        language: true,
                        audioPath: true,
                        description: true,
                    },
                },
            },
        });

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }
}
