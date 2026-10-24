import {
    Controller,
    DefaultValuePipe,
    Get,
    Inject,
    NotFoundException,
    Param,
    ParseFloatPipe,
    ParseIntPipe,
    Query,
} from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";

import { DatabaseProviderKey } from "@/constants.js";

import { PoiService } from "./poi.service.js";

@Controller("poi")
export class PoiController {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        private readonly poiService: PoiService,
    ) {}

    @Get()
    @AllowAnonymous()
    public async getAllActive(
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.poiService.getAll(limit, offset);
    }

    @AllowAnonymous()
    @Get(":id")
    public async getById(@Param("id") id: string) {
        const result = await this.poiService.getById(id);

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }

    @AllowAnonymous()
    @Get("nearby")
    public async getNearby(
        @Query("lat", ParseFloatPipe) lat: number,
        @Query("lng", ParseFloatPipe) lng: number,
        @Query("radius", ParseFloatPipe) radius: number,
    ) {
        return this.poiService.getNearby(lat, lng, radius);
    }
}
