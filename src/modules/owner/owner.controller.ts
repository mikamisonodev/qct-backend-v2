import {
    Body,
    Controller,
    DefaultValuePipe,
    Get,
    ParseIntPipe,
    Post,
    Query,
    Sse,
} from "@nestjs/common";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { fromEvent } from "rxjs";

import { RegistrationDto } from "./dto/index.js";
import { OwnerService } from "./owner.service.js";

@Controller("owner")
export class OwnerController {
    constructor(private readonly ownerService: OwnerService) {}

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

    @Get("notification")
    public async getNotifications(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.ownerService.getNotifications(session.user.id, limit, offset);
    }

    @Sse("notification/stream")
    public receiveNotification(@Session() session: UserSession<App.AuthProviderValue>) {
        return fromEvent(this.ownerService, `notification:${session.user.id}`);
    }
}
