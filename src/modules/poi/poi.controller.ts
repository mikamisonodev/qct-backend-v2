import {
    Body,
    Controller,
    DefaultValuePipe,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    NotFoundException,
    Param,
    ParseFilePipeBuilder,
    ParseIntPipe,
    ParseUUIDPipe,
    Patch,
    Post,
    Query,
    Sse,
    UploadedFiles,
    UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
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
import { OptionalAuth, Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { fromEvent, map, merge } from "rxjs";

import {
    PoiDetailResponseDto,
    PoiResponseDto,
    PoiTranslationEventResponseDto,
} from "@/common/swagger.js";
import { Role } from "@/constants.js";

import { CreatePoiDto, UpdatePoiDto } from "./dto/index.js";
import { PoiService } from "./poi.service.js";

@Controller("poi")
@ApiTags("POI")
export class PoiController {
    constructor(private readonly poiService: PoiService) {}

    @Get()
    @OptionalAuth()
    @ApiOperation({ summary: "List active points of interest" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10, minimum: 1 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0, minimum: 0 })
    @ApiOkResponse({ type: [PoiResponseDto] })
    public async getAll(
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
        @Session() session?: UserSession<App.AuthProviderValue>,
    ) {
        return this.poiService.getAll(limit, offset, true, session?.user.id);
    }

    @Get(":id")
    @OptionalAuth()
    @ApiOperation({ summary: "Get an active point of interest" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: PoiDetailResponseDto })
    @ApiResponse({ status: 404, description: "POI not found" })
    public async getById(
        @Param("id", ParseUUIDPipe) id: string,
        @Session() session?: UserSession<App.AuthProviderValue>,
    ) {
        const result = await this.poiService.getById(id, true, session?.user.id);

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }

    @Post()
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Create a point of interest" })
    @ApiConsumes("multipart/form-data")
    @ApiBody({
        schema: {
            allOf: [
                { $ref: getSchemaPath(CreatePoiDto) },
                {
                    type: "object",
                    properties: {
                        image: { type: "array", items: { type: "string", format: "binary" } },
                    },
                },
            ],
        },
    })
    @ApiOkResponse({ type: PoiResponseDto })
    @UseInterceptors(FilesInterceptor("image", 10))
    public async create(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Body() body: CreatePoiDto,
        @UploadedFiles(
            new ParseFilePipeBuilder()
                .addFileTypeValidator({ fileType: /image\/(jpeg|png)$/ })
                .addMaxSizeValidator({ maxSize: 2 * 1024 * 1024 })
                .build({ fileIsRequired: false }),
        )
        images: Express.Multer.File[],
    ) {
        return this.poiService.create(session.user.id, body, images);
    }

    @Post(":id/activation-request")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Request POI activation" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({
        schema: { type: "object", properties: { id: { type: "string", format: "uuid" } } },
    })
    @HttpCode(HttpStatus.OK)
    public async activationRequest(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.poiService.activationRequest(session.user.id, id);
    }

    @Patch(":id")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Update a point of interest" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiConsumes("multipart/form-data")
    @ApiBody({
        schema: {
            allOf: [
                { $ref: getSchemaPath(UpdatePoiDto) },
                {
                    type: "object",
                    properties: {
                        image: { type: "array", items: { type: "string", format: "binary" } },
                    },
                },
            ],
        },
    })
    @ApiOkResponse({ type: PoiResponseDto })
    @ApiResponse({ status: 404, description: "POI not found" })
    @UseInterceptors(FilesInterceptor("image", 10))
    public async update(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
        @Body() body: UpdatePoiDto,
        @UploadedFiles(
            new ParseFilePipeBuilder()
                .addFileTypeValidator({ fileType: /image\/(jpeg|png)$/ })
                .addMaxSizeValidator({ maxSize: 2 * 1024 * 1024 })
                .build({ fileIsRequired: false }),
        )
        images: Express.Multer.File[],
    ) {
        const result = await this.poiService.update(session.user.id, id, body, images);

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }

    @Delete(":id")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Delete a point of interest" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: PoiResponseDto })
    public async delete(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.poiService.delete(session.user.id, id);
    }

    @Sse("translation/event")
    @Roles([Role.POIOwner])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Stream POI translation progress" })
    @ApiOkResponse({
        type: PoiTranslationEventResponseDto,
        description: "Server-sent translation events",
    })
    public translationProgress(@Session() session: UserSession<App.AuthProviderValue>) {
        const $active = fromEvent(this.poiService, `task:${session.user.id}:active`);
        const $progress = fromEvent(this.poiService, `task:${session.user.id}:progress`);
        const $completed = fromEvent(this.poiService, `task:${session.user.id}:completed`);
        const $failed = fromEvent(this.poiService, `task:${session.user.id}:failed`);

        return merge($active, $progress, $completed, $failed).pipe(map(event => ({ data: event })));
    }
}
