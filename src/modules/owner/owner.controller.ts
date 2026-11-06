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
import {
    ApiCookieAuth,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from "@nestjs/swagger";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { fromEvent } from "rxjs";

import {
    AdminRegistrationResponseDto,
    CountResponseDto,
    MenuResponseDto,
    NotificationResponseDto,
    PoiResponseDto,
    RegistrationResponseDto,
} from "@/common/swagger.js";
import { Role, SubmissionStatus } from "@/constants.js";
import { MenuService } from "@/modules/menu/menu.service.js";
import { PoiService } from "@/modules/poi/poi.service.js";

import { AdminNoteDto, RegistrationDto } from "./dto/index.js";
import { OwnerService } from "./owner.service.js";

@Controller("owner")
@ApiTags("Owner")
export class OwnerController {
    constructor(
        private readonly ownerService: OwnerService,
        private readonly menuService: MenuService,
        private readonly poiService: PoiService,
    ) {}

    @Get("poi")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "List the current owner's POIs" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0 })
    @ApiOkResponse({ type: [PoiResponseDto] })
    public async getAllPoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.poiService.getAll(limit, offset, false, session.user.id);
    }

    @Get("menu")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "List the current owner's menus" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0 })
    @ApiOkResponse({ type: [MenuResponseDto] })
    public async getAllMenu(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.menuService.getAll(limit, offset, session.user.id);
    }

    @Get("registration")
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "List owner registrations" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0 })
    @ApiQuery({ name: "status", enum: SubmissionStatus, required: false })
    @ApiOkResponse({ type: [AdminRegistrationResponseDto] })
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
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Get an owner registration" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: RegistrationResponseDto })
    @ApiResponse({ status: 404, description: "Registration not found" })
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
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Create an owner registration" })
    @ApiOkResponse({ type: RegistrationResponseDto })
    public async createRegistration(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Body() body: RegistrationDto,
    ) {
        return this.ownerService.createRegistration(session.user.id, body);
    }

    @Post("registration/:id/approve")
    @Roles([Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Approve an owner registration" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: RegistrationResponseDto })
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
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Reject an owner registration" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: RegistrationResponseDto })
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
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "List owner notifications" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0 })
    @ApiOkResponse({ type: [NotificationResponseDto] })
    public async getAllNotification(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.ownerService.getAllNotification(session.user.id, limit, offset);
    }

    @Patch("notification/all-read")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Mark all notifications as read" })
    @ApiOkResponse({ type: CountResponseDto })
    public async markAllNotificationAsRead(@Session() session: UserSession<App.AuthProviderValue>) {
        const result = await this.ownerService.markAllNotificationAsRead(session.user.id);

        return { count: result.count };
    }

    @Patch("notification/:id/read")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Mark one notification as read" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({
        type: NotificationResponseDto,
        description: "Server-sent notification events",
    })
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
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Stream owner notifications" })
    @ApiOkResponse({ type: NotificationResponseDto })
    public async notificationEvent(@Session() session: UserSession<App.AuthProviderValue>) {
        return fromEvent(this.ownerService, `notification:${session.user.id}`);
    }
}
