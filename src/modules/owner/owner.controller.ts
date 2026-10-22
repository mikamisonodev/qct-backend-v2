import {
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    Inject,
    NotFoundException,
    Param,
    Patch,
    Post,
    Res,
} from "@nestjs/common";
import { AllowAnonymous, Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";
import type { Response } from "express";

import { AuthProviderKey } from "@/constants.js";
import { CreatePoiDto, UpdatePoiDto } from "@/modules/poi/dto/index.js";

import { RegistrationDto } from "./dto/index.js";
import { OwnerService } from "./owner.service.js";

@Controller("owner")
export class OwnerController {
    constructor(
        @Inject(AuthProviderKey) private readonly authProvider: App.AuthProviderValue,
        private readonly ownerService: OwnerService,
    ) {}

    @AllowAnonymous()
    @Post("registation")
    public async createOwnerRegistration(
        @Res({ passthrough: true }) res: Response,
        @Body() body: RegistrationDto,
    ) {
        const result = await this.authProvider.api.createUser({
            returnHeaders: true,
            body: {
                name: body.name,
                email: body.email,
                password: body.password,
                role: "poiOwner",
            },
        });

        await this.ownerService.createRegistration(result.response.user.id, {
            businessName: body.businessName,
            businessAddress: body.businessAddress,
            businessPhone: body.businessPhone,
        });

        for (const [key, value] of result.headers.entries()) {
            res.setHeader(key, value);
        }

        return result.response;
    }

    @Post("poi")
    @Roles(["poiOwner"])
    public async createPoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Body() body: CreatePoiDto,
    ) {
        if (!session.user.isPoiOwnerVerified) {
            throw new ForbiddenException("User is not verified as a POI owner");
        }

        return this.ownerService.createPoiSubmission(session.user.id, "create", {
            name: body.name,
            description: body.description,
            location: { x: body.location[0], y: body.location[1] },
            action: "create",
            ownerId: session.user.id,
            menuId: body.menuId,
        });
    }

    @Get("poi")
    @Roles(["poiOwner"])
    public async getPois(@Session() session: UserSession<App.AuthProviderValue>) {
        return this.ownerService.getPois(session.user.id);
    }

    @Get("poi/:id")
    @Roles(["poiOwner"])
    public async getPoiById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
    ) {
        const poi = await this.ownerService.getPoiById(session.user.id, id);

        if (!poi) {
            throw new NotFoundException();
        }

        return poi;
    }

    @Patch("poi/:id")
    @Roles(["poiOwner"])
    public async updatePoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
        @Body() body: UpdatePoiDto,
    ) {
        if (!session.user.isPoiOwnerVerified) {
            throw new ForbiddenException("User is not verified as a POI owner");
        }

        return this.ownerService.createPoiSubmission(session.user.id, "update", {
            location: body.location ? { x: body.location[0], y: body.location[1] } : undefined,
            name: body.name,
            description: body.description,
            action: "update",
            poiId: id,
        });
    }

    @Delete("poi/:id")
    @Roles(["poiOwner"])
    public async deletePoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
    ) {
        if (!session.user.isPoiOwnerVerified) {
            throw new ForbiddenException("User is not verified as a POI owner");
        }

        return this.ownerService.createPoiSubmission(session.user.id, "delete", {
            action: "delete",
            poiId: id,
        });
    }
}
