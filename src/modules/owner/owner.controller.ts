import { Body, Controller, Inject, Post, Res } from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";
import type { Response } from "express";

import { AuthProviderKey } from "@/constants.js";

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
}
