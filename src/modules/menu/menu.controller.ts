import { Controller, Get, NotFoundException, Param } from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";

import { MenuService } from "./menu.service.js";

@Controller("menu")
export class MenuController {
    constructor(private readonly menuService: MenuService) {}

    @Get()
    @AllowAnonymous()
    public getAll() {
        return this.menuService.getAll();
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
}
