import { Controller, Get, NotFoundException, Param } from "@nestjs/common";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { OwnerService } from "./owner.service.js";

@Controller("owner")
export class OwnerController {
    constructor(private readonly ownerService: OwnerService) {}

    @Get("poi")
    public async getPois(@Session() session: UserSession) {
        return this.ownerService.getPois(session.user.id);
    }

    @Get("poi/:id")
    public async getPoiById(@Param("id") id: string, @Session() session: UserSession) {
        const poi = await this.ownerService.getPoiById(session.user.id, id);

        if (!poi) {
            throw new NotFoundException();
        }

        return poi;
    }
}
