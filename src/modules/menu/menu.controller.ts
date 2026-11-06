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
    ApiBody,
    ApiConsumes,
    ApiCookieAuth,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiResponse,
    ApiTags,
    getSchemaPath,
} from "@nestjs/swagger";
import { AllowAnonymous, Roles, type UserSession } from "@thallesp/nestjs-better-auth";
import { EMPTY, fromEvent, merge, Observable } from "rxjs";

import { MenuDetailResponseDto, MenuResponseDto } from "@/common/swagger.js";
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
    @ApiResponse({ status: 404, description: "Menu not found" })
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
    @ApiOkResponse({ type: MenuResponseDto })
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
    @ApiResponse({ status: 404, description: "Menu not found" })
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
    public async delete(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.menuService.delete(session.user.id, id);
    }

    @Sse("translation/event")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Stream menu translation progress" })
    @ApiResponse({ status: 200, description: "Server-sent translation events" })
    public translationProgress(@Session() session: UserSession<App.AuthProviderValue>) {
        const $active = fromEvent(this.menuService, `task:${session.user.id}:active`);
        const $progress = fromEvent(this.menuService, `task:${session.user.id}:progress`);
        const $completed = fromEvent(this.menuService, `task:${session.user.id}:completed`);
        const $failed = fromEvent(this.menuService, `task:${session.user.id}:failed`);

        return merge($active, $progress, $completed, $failed);
    }

    @AllowAnonymous()
    @ApiOperation({ summary: "Join menu room" })
    @ApiResponse({ status: 200, description: "Server-sent menu room events" })
    @Sse(":id/room")
    public async room(@Param("id", ParseUUIDPipe) id: string, @SseSignal() signal: AbortSignal) {
        const session = await this.menuService.createRoomSession(id);

        if (signal.aborted) {
            session.close();

            return EMPTY;
        }

        return new Observable(subscriber => {
            const onData = (count: number) => subscriber.next({ data: { joinedCount: count } });
            const onAbort = () => subscriber.complete();

            this.menuService.on(`menu-room:${id}`, onData);
            signal.addEventListener("abort", onAbort, { once: true });

            this.menuService.emit(`menu-room:${id}`, session.joinedCount);

            return () => {
                this.menuService.off(`menu-room:${id}`, onData);
                signal.removeEventListener("abort", onAbort);
                session.close();
            };
        });
    }
}
