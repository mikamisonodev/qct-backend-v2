import { Controller, Get, Inject, NotFoundException, Param } from "@nestjs/common";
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
    public async getAllActive() {
        return this.poiService.getAll({ checkActive: true });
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
