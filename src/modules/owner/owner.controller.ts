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
    ApiBadRequestResponse,
    ApiCookieAuth,
    ApiCreatedResponse,
    ApiExtraModels,
    ApiForbiddenResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiTags,
    ApiUnauthorizedResponse,
    getSchemaPath,
} from "@nestjs/swagger";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { fromEvent } from "rxjs";

import {
    AdminRegistrationResponseDto,
    CountResponseDto,
    MenuDetailResponseDto,
    MenuResponseDto,
    NotificationResponseDto,
    PoiDetailResponseDto,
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
@ApiExtraModels(RegistrationResponseDto, AdminRegistrationResponseDto)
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
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10, minimum: 1 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0, minimum: 0 })
    @ApiOkResponse({ type: [PoiResponseDto] })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    public async getAllPoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.poiService.getAll(limit, offset, session.user.id);
    }

    @Get("poi/:id")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Get a point of interest owned by the current user" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: PoiDetailResponseDto })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    @ApiNotFoundResponse({ description: "POI not found" })
    public async getPoiById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        const result = await this.poiService.getById(id, session.user.id);

        if (!result) {
            throw new NotFoundException("POI not found");
        }

        return result;
    }

    @Get("menu")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "List the current owner's menus" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10, minimum: 1 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0, minimum: 0 })
    @ApiOkResponse({ type: [MenuResponseDto] })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    public async getAllMenu(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.menuService.getAll(limit, offset, session.user.id);
    }

    @Get("menu/:id")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Get a menu owned by the current user" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: MenuDetailResponseDto })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    @ApiNotFoundResponse({ description: "Menu not found" })
    public async getMenuById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        const result = await this.menuService.getById(id, session.user.id);

        if (!result) {
            throw new NotFoundException("Menu not found");
        }

        return result;
    }

    @Get("registration")
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "List owner registrations" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10, minimum: 1 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0, minimum: 0 })
    @ApiQuery({
        name: "status",
        enum: SubmissionStatus,
        required: false,
        example: SubmissionStatus.Pending,
    })
    @ApiOkResponse({
        description: "List of owner registrations",
        schema: {
            anyOf: [
                { type: "array", items: { $ref: getSchemaPath(AdminRegistrationResponseDto) } },
                { type: "array", items: { $ref: getSchemaPath(RegistrationResponseDto) } },
            ],
        },
    })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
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
    @ApiOkResponse({
        description: "Owner registration details",
        schema: {
            anyOf: [
                { $ref: getSchemaPath(AdminRegistrationResponseDto) },
                { $ref: getSchemaPath(RegistrationResponseDto) },
            ],
        },
    })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiNotFoundResponse({ description: "Registration not found" })
    public async getRegistrationById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        const result = await this.ownerService.getRegistrationById(
            id,
            session.user.role !== Role.Admin ? session.user.id : undefined,
        );

        if (!result) {
            throw new NotFoundException("Registration not found");
        }

        return result;
    }

    @Post("registration")
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Create an owner registration" })
    @ApiCreatedResponse({
        type: RegistrationResponseDto,
        description: "Owner registration created successfully",
    })
    @ApiBadRequestResponse({ description: "Invalid input data" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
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
    @ApiOkResponse({
        type: RegistrationResponseDto,
        description: "Registration approved successfully",
    })
    @ApiBadRequestResponse({ description: "Invalid input data" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires Admin role" })
    @ApiNotFoundResponse({ description: "Registration not found" })
    @HttpCode(HttpStatus.OK)
    public async approveregistration(
        @Param("id", ParseUUIDPipe) id: string,
        @Body() body: AdminNoteDto,
    ) {
        const result = await this.ownerService.changeRegistrationStatus(
            id,
            SubmissionStatus.Approved,
            body.adminNote,
        );

        if (!result) {
            throw new NotFoundException("Registration not found");
        }

        return result;
    }

    @Post("registration/:id/reject")
    @Roles([Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Reject an owner registration" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({
        type: RegistrationResponseDto,
        description: "Registration rejected successfully",
    })
    @ApiBadRequestResponse({ description: "Invalid input data" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires Admin role" })
    @ApiNotFoundResponse({ description: "Registration not found" })
    @HttpCode(HttpStatus.OK)
    public async rejectregistration(
        @Param("id", ParseUUIDPipe) id: string,
        @Body() body: AdminNoteDto,
    ) {
        const result = await this.ownerService.changeRegistrationStatus(
            id,
            SubmissionStatus.Rejected,
            body.adminNote,
        );

        if (!result) {
            throw new NotFoundException("Registration not found");
        }

        return result;
    }

    @Get("notification")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "List owner notifications" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10, minimum: 1 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0, minimum: 0 })
    @ApiOkResponse({ type: [NotificationResponseDto] })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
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
    @ApiOkResponse({
        type: CountResponseDto,
        description: "Number of notifications marked as read",
    })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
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
        description: "Notification marked as read",
    })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    @ApiNotFoundResponse({ description: "Notification not found" })
    public async markNotificationAsRead(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        const notification = await this.ownerService.markNotificationAsRead(session.user.id, id);

        if (!notification) {
            throw new NotFoundException("Notification not found");
        }

        return notification;
    }

    @Sse("notification/event")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Stream owner notifications" })
    @ApiOkResponse({
        type: NotificationResponseDto,
        description: "Server-sent notification events",
    })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    public async notificationEvent(@Session() session: UserSession<App.AuthProviderValue>) {
        return fromEvent(this.ownerService, `notification:${session.user.id}`);
    }
}
