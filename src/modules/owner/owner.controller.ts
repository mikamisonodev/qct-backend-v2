import { Body, Controller, Inject, Post } from "@nestjs/common";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { AuthProviderKey } from "@/constants.js";

import { RegistrationDto } from "./dto/index.js";
import { OwnerService } from "./owner.service.js";

@Controller("owner")
export class OwnerController {
    constructor(
        @Inject(AuthProviderKey) private readonly authProvider: App.AuthProviderValue,
        private readonly ownerService: OwnerService,
    ) {}

    @Post("registation")
    public async createOwnerRegistration(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Body() body: RegistrationDto,
    ) {
        await this.ownerService.createRegistration(session.user.id, {
            businessName: body.businessName,
            businessAddress: body.businessAddress,
            businessPhone: body.businessPhone,
        });
    }
}
