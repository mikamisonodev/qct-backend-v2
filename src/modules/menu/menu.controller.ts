import {
    Body,
    Controller,
    DefaultValuePipe,
    Delete,
    Get,
    NotFoundException,
    Param,
    ParseFilePipeBuilder,
    ParseIntPipe,
    ParseUUIDPipe,
    Patch,
    Post,
    Query,
    Session,
    Sse,
    SseSignal,
    UploadedFile,
    UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
    ApiBadRequestResponse,
    ApiBody,
    ApiConsumes,
    ApiCookieAuth,
    ApiCreatedResponse,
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
import { AllowAnonymous, Roles, type UserSession } from "@thallesp/nestjs-better-auth";
import { EMPTY, fromEvent, map, merge, Observable } from "rxjs";

import {
    MenuDetailResponseDto,
    MenuResponseDto,
    MenuTranslationEventResponseDto,
    RoomEventResponseDto,
} from "@/common/swagger.js";
import { Role } from "@/constants.js";

import { CreateMenuDto, UpdateMenuDto } from "./dto/index.js";
import { MenuService } from "./menu.service.js";

@Controller("menu")
@ApiTags("Menu")
export class MenuController {
    constructor(private readonly menuService: MenuService) {}

    @Get()
    @AllowAnonymous()
    @ApiOperation({ summary: "List menus" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10, minimum: 1 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0, minimum: 0 })
    @ApiOkResponse({ type: [MenuResponseDto] })
    public getAll(
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.menuService.getAll(limit, offset);
    }

    @Get(":id")
    @AllowAnonymous()
    @ApiOperation({ summary: "Get a menu" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: MenuDetailResponseDto })
    @ApiNotFoundResponse({ description: "Menu not found" })
    public async getById(@Param("id", ParseUUIDPipe) id: string) {
        const result = await this.menuService.getById(id);

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }

    @Post()
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Create a menu" })
    @ApiConsumes("multipart/form-data")
    @ApiBody({
        schema: {
            allOf: [
                { $ref: getSchemaPath(CreateMenuDto) },
                { type: "object", properties: { image: { type: "string", format: "binary" } } },
            ],
        },
    })
    @ApiCreatedResponse({ type: MenuResponseDto, description: "Menu created successfully" })
    @ApiBadRequestResponse({ description: "Invalid input data or image format" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    @UseInterceptors(FileInterceptor("image"))
    public create(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Body() data: CreateMenuDto,
        @UploadedFile(
            new ParseFilePipeBuilder()
                .addFileTypeValidator({ fileType: /image\/(jpeg|png)$/ })
                .addMaxSizeValidator({ maxSize: 2 * 1024 * 1024 })
                .build({ fileIsRequired: false }),
        )
        image?: Express.Multer.File,
    ) {
        return this.menuService.create(session.user.id, data, image);
    }

    @Patch(":id")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Update a menu" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiConsumes("multipart/form-data")
    @ApiBody({
        schema: {
            allOf: [
                { $ref: getSchemaPath(UpdateMenuDto) },
                { type: "object", properties: { image: { type: "string", format: "binary" } } },
            ],
        },
    })
    @ApiOkResponse({ type: MenuResponseDto })
    @ApiBadRequestResponse({ description: "Invalid input data or image format" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    @ApiNotFoundResponse({ description: "Menu not found" })
    @UseInterceptors(FileInterceptor("image"))
    public async update(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
        @Body() data: UpdateMenuDto,
        @UploadedFile(
            new ParseFilePipeBuilder()
                .addFileTypeValidator({ fileType: /image\/(jpeg|png)$/ })
                .addMaxSizeValidator({ maxSize: 2 * 1024 * 1024 })
                .build({ fileIsRequired: false }),
        )
        image?: Express.Multer.File,
    ) {
        const result = await this.menuService.update(id, session.user.id, image, data);

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }

    @Delete(":id")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Delete a menu" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: MenuResponseDto })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    @ApiNotFoundResponse({ description: "Menu not found" })
    public async delete(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.menuService.delete(id, session.user.id);
    }

    @Sse("translation/event")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Stream menu translation progress" })
    @ApiOkResponse({
        type: MenuTranslationEventResponseDto,
        description: "Server-sent translation events",
    })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    public translationProgress(@Session() session: UserSession<App.AuthProviderValue>) {
        const $active = fromEvent(this.menuService, `task:${session.user.id}:active`);
        const $progress = fromEvent(this.menuService, `task:${session.user.id}:progress`);
        const $completed = fromEvent(this.menuService, `task:${session.user.id}:completed`);
        const $failed = fromEvent(this.menuService, `task:${session.user.id}:failed`);

        return merge($active, $progress, $completed, $failed).pipe(map(event => ({ data: event })));
    }

    @AllowAnonymous()
    @ApiOperation({ summary: "Join menu room" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({
        type: RoomEventResponseDto,
        description: "Server-sent menu room events",
    })
    @ApiNotFoundResponse({ description: "Menu not found" })
    @Sse(":id/room")
    public async room(@Param("id", ParseUUIDPipe) id: string, @SseSignal() signal: AbortSignal) {
        const session = await this.menuService.createRoomSession(id);

        if (signal.aborted) {
            session.close();
            return EMPTY;
        }

        const eventName = `menu-room:${id}`;

        return new Observable(subscriber => {
            const onData = (count: number) => {
                subscriber.next({
                    data: { joinedCount: count },
                });
            };

            const onAbort = () => {
                subscriber.complete();
            };

            // Đăng ký listener trước khi gửi snapshot.
            this.menuService.on(eventName, onData);

            signal.addEventListener("abort", onAbort, {
                once: true,
            });

            // Kiểm tra lại để tránh bỏ lỡ abort event.
            if (signal.aborted) {
                subscriber.complete();
            } else {
                // Gửi số lượng thành viên hiện tại.
                subscriber.next({
                    data: {
                        joinedCount: this.menuService.getRoomJoinedCount(id),
                    },
                });
            }

            return () => {
                // Gỡ listener trước khi close để không nhận
                // event do chính session này tạo ra.
                this.menuService.off(eventName, onData);

                signal.removeEventListener("abort", onAbort);

                session.close();
            };
        });
    }

    @Sse(":id/room/count")
    @ApiOperation({ summary: "Stream menu room joined count" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({
        type: RoomEventResponseDto,
        description: "Server-sent menu room joined count events",
    })
    @ApiNotFoundResponse({ description: "Menu not found" })
    public async roomJoinedCount(@Param("id", ParseUUIDPipe) id: string) {
        return fromEvent(this.menuService, `menu-room:${id}`).pipe(
            map(count => ({ data: { joinedCount: count } })),
        );
    }

    @AllowAnonymous()
    @ApiOperation({ summary: "Get menu room joined count" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({
        type: RoomEventResponseDto,
        description: "Menu room joined count",
    })
    @ApiNotFoundResponse({ description: "Menu not found" })
    @Get(":id/room/joined")
    public async getRoomJoinedCount(@Param("id", ParseUUIDPipe) id: string) {
        return { joinedCount: this.menuService.getRoomJoinedCount(id) };
    }
}
