import {
    Controller,
    Get,
    Inject,
    NotFoundException,
    Param,
    ParseFloatPipe,
    Query,
} from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";
import { and, eq, sql } from "drizzle-orm";

import { DatabaseProviderKey } from "@/constants.js";
import { poi } from "@/db/schemas/index.js";

import { PoiService } from "./poi.service.js";

@Controller("poi")
export class PoiController {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        private readonly poiService: PoiService,
    ) {}

    @Get()
    @AllowAnonymous()
    public async getAllActive() {
        return this.poiService.getAll({ checkActive: true });
    }

    @AllowAnonymous()
    @Get("nearby")
    public async getNearby(
        @Query("lat", ParseFloatPipe) lat: number,
        @Query("lng", ParseFloatPipe) lng: number,
        @Query("radius", ParseFloatPipe) radius: number,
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
        const result = await this.poiService.getById(id, { checkActive: true });

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }
}
