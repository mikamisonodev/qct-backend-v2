import {
    Controller,
    DefaultValuePipe,
    Get,
    NotFoundException,
    Param,
    ParseIntPipe,
    Query,
} from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";

import { MenuService } from "./menu.service.js";

@Controller("menu")
export class MenuController {
    constructor(private readonly menuService: MenuService) {}

    @Get()
    @AllowAnonymous()
    public getAll(
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.menuService.getAll(limit, offset);
    }

    @Get(":id")
    @AllowAnonymous()
    public async getById(@Param("id") id: string) {
        const result = await this.menuService.getById(id);

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }

    @AllowAnonymous()
    @Get(":id/pois")
    public async getPoisByMenuId(@Param("id") id: string) {
        const result = await this.menuService.getPoisByMenuId(id);

        if (!result.length) {
            throw new NotFoundException();
        }

        return result;
    }
}
