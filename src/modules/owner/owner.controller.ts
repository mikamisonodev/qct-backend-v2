import {
    Body,
    Controller,
    DefaultValuePipe,
    Get,
    HttpCode,
    HttpStatus,
    NotFoundException,
    Param,
    ParseEnumPipe,
    ParseIntPipe,
    ParseUUIDPipe,
    Patch,
    Post,
    Query,
    Sse,
} from "@nestjs/common";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { fromEvent } from "rxjs";

import { Role, SubmissionStatus } from "@/constants.js";
import { MenuService } from "@/modules/menu/menu.service.js";
import { PoiService } from "@/modules/poi/poi.service.js";

import { AdminNoteDto, RegistrationDto } from "./dto/index.js";
import { OwnerService } from "./owner.service.js";

@Controller("owner")
export class OwnerController {
    constructor(
        private readonly ownerService: OwnerService,
        private readonly menuService: MenuService,
        private readonly poiService: PoiService,
    ) {}

    @Get("poi")
    @Roles([Role.POIOwner])
    public async getAllPoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.poiService.getAll(limit, offset, false, session.user.id);
    }

    @Get("menu")
    @Roles([Role.POIOwner])
    public async getAllMenu(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.menuService.getAll(limit, offset, session.user.id);
    }

    @Get("registration")
    public async getAllRegistration(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
        @Query(
            "status",
            new DefaultValuePipe(SubmissionStatus.Pending),
            new ParseEnumPipe(SubmissionStatus),
        )
        status: SubmissionStatus,
    ) {
        return this.ownerService.getAllRegistration(
            limit,
            offset,
            status,
            session.user.role !== Role.Admin ? session.user.id : undefined,
        );
    }

    @Get("registration/:id")
    public async getRegistrationById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.ownerService.getRegistrationById(
            id,
            session.user.role !== Role.Admin ? session.user.id : undefined,
        );
    }

    @Post("registration")
    public async createRegistration(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Body() body: RegistrationDto,
    ) {
        return this.ownerService.createRegistration(session.user.id, body);
    }

    @Post("registration/:id/approve")
    @Roles([Role.Admin])
    @HttpCode(HttpStatus.OK)
    public async approveregistration(
        @Param("id", ParseUUIDPipe) id: string,
        @Body() body: AdminNoteDto,
    ) {
        return this.ownerService.changeRegistrationStatus(
            id,
            SubmissionStatus.Approved,
            body.adminNote,
        );
    }

    @Post("registration/:id/reject")
    @Roles([Role.Admin])
    @HttpCode(HttpStatus.OK)
    public async rejectregistration(
        @Param("id", ParseUUIDPipe) id: string,
        @Body() body: AdminNoteDto,
    ) {
        return this.ownerService.changeRegistrationStatus(
            id,
            SubmissionStatus.Rejected,
            body.adminNote,
        );
    }

    @Get("notification")
    @Roles([Role.POIOwner])
    public async getAllNotification(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.ownerService.getAllNotification(session.user.id, limit, offset);
    }

    @Patch("notification/all-read")
    @Roles([Role.POIOwner])
    public async markAllNotificationAsRead(@Session() session: UserSession<App.AuthProviderValue>) {
        const result = await this.ownerService.markAllNotificationAsRead(session.user.id);

        return { count: result.count };
    }

    @Patch("notification/:id/read")
    @Roles([Role.POIOwner])
    public async markNotificationAsRead(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        const notification = await this.ownerService.markNotificationAsRead(session.user.id, id);

        if (!notification) {
            throw new NotFoundException();
        }

        return notification;
    }

    @Sse("notification/event")
    @Roles([Role.POIOwner])
    public async notificationEvent(@Session() session: UserSession<App.AuthProviderValue>) {
        return fromEvent(this.ownerService, `notification:${session.user.id}`);
    }
}
