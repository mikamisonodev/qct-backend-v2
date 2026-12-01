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
    ParseEnumPipe,
    ParseFilePipeBuilder,
    ParseFloatPipe,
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
    ApiBadRequestResponse,
    ApiBody,
    ApiConflictResponse,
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
import {
    AllowAnonymous,
    OptionalAuth,
    Roles,
    Session,
    type UserSession,
} from "@thallesp/nestjs-better-auth";
import { fromEvent, map, merge } from "rxjs";

import {
    CountResponseDto,
    IdResponseDto,
    PoiDetailResponseDto,
    PoiResponseDto,
    PoiTranslationEventResponseDto,
} from "@/common/swagger.js";
import { Language, Role } from "@/constants.js";

import { CreatePoiDto, UpdatePoiDto } from "./dto/index.js";
import { PoiService } from "./poi.service.js";

@Controller("poi")
@ApiTags("POI")
export class PoiController {
    constructor(private readonly poiService: PoiService) {}

    @Get()
    @OptionalAuth()
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({
        summary: "List points of interest",
        description:
            "List points of interest. By default, returns active POIs. Admin users can optionally provide ownerId to list POIs (including inactive ones) of a specific owner.",
    })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10, minimum: 1 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0, minimum: 0 })
    @ApiQuery({
        name: "ownerId",
        required: false,
        type: String,
        description:
            "Optional owner ID filter (available to Admin only to list all POIs of an owner).",
    })
    @ApiOkResponse({ type: [PoiResponseDto] })
    public async getAll(
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
        @Session() session?: UserSession<App.AuthProviderValue>,
        @Query("ownerId") ownerId?: string,
    ) {
        if (ownerId && session && session.user.role === Role.Admin) {
            return this.poiService.getAll(limit, offset, ownerId);
        }

        return this.poiService.getAll(limit, offset);
    }

    @Get("nearby")
    @AllowAnonymous()
    @ApiOperation({
        summary: "Get nearby points of interest",
        description:
            "Get active points of interest within a given radius (in meters) from the specified latitude and longitude.",
    })
    @ApiQuery({
        name: "lat",
        required: true,
        type: Number,
        example: 10.76,
        description: "Latitude",
    })
    @ApiQuery({
        name: "lng",
        required: true,
        type: Number,
        example: 106.7,
        description: "Longitude",
    })
    @ApiQuery({
        name: "radius",
        required: true,
        type: Number,
        example: 1000,
        minimum: 0,
        description: "Search radius in meters",
    })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10, minimum: 1 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0, minimum: 0 })
    @ApiOkResponse({ type: [PoiResponseDto] })
    @ApiBadRequestResponse({ description: "Invalid query parameters" })
    public async getNearby(
        @Query("lat", ParseFloatPipe) lat: number,
        @Query("lng", ParseFloatPipe) lng: number,
        @Query("radius", ParseFloatPipe) radius: number,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.poiService.getNearby(lat, lng, radius, limit, offset);
    }

    @Get(":id")
    @OptionalAuth()
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({
        summary: "Get a point of interest by ID",
        description:
            "Get details of a point of interest. By default, only active POIs can be retrieved. Admin users can optionally provide ownerId to retrieve an inactive POI belonging to that owner.",
    })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiQuery({
        name: "ownerId",
        required: false,
        type: String,
        description:
            "Optional owner ID filter (available to Admin only to retrieve inactive POIs).",
    })
    @ApiOkResponse({ type: PoiDetailResponseDto })
    @ApiNotFoundResponse({ description: "POI not found" })
    public async getById(
        @Param("id", ParseUUIDPipe) id: string,
        @Session() session?: UserSession<App.AuthProviderValue>,
        @Query("ownerId") ownerId?: string,
    ) {
        let result = null;

        if (ownerId && session && session.user.role === Role.Admin) {
            result = await this.poiService.getById(id, ownerId);
        } else {
            result = await this.poiService.getById(id);
        }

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
    @ApiCreatedResponse({
        type: PoiResponseDto,
        description: "Point of interest created successfully",
    })
    @ApiConflictResponse({ description: "A POI already exists within 20 meters of this location" })
    @ApiBadRequestResponse({ description: "Invalid input data or image format" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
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
    @ApiOkResponse({ type: IdResponseDto, description: "Activation request created" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    @ApiNotFoundResponse({ description: "POI not found or activation already requested" })
    @HttpCode(HttpStatus.OK)
    public async activationRequest(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.poiService.activationRequest(session.user.id, id);
    }

    @Post(":id/visit")
    @AllowAnonymous()
    @ApiOperation({ summary: "Record a POI visit" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: CountResponseDto, description: "Updated POI visit count" })
    @ApiNotFoundResponse({ description: "POI not found" })
    @HttpCode(HttpStatus.OK)
    public async recordVisit(@Param("id", ParseUUIDPipe) id: string) {
        return this.poiService.recordVisit(id);
    }

    @Post(":id/listen")
    @AllowAnonymous()
    @ApiOperation({ summary: "Record a POI localization audio listen" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiQuery({
        name: "language",
        enum: Language,
        required: true,
        example: Language.Vietnamese,
        description: "Language of the localization audio listened to",
    })
    @ApiOkResponse({ type: CountResponseDto, description: "Updated localization listen count" })
    @ApiBadRequestResponse({ description: "Invalid language parameter" })
    @ApiNotFoundResponse({ description: "POI or localization not found" })
    @HttpCode(HttpStatus.OK)
    public async recordListen(
        @Param("id", ParseUUIDPipe) id: string,
        @Query("language", new ParseEnumPipe(Language)) language: Language,
    ) {
        return this.poiService.recordListen(id, language);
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
    @ApiBadRequestResponse({ description: "Invalid input data or image format" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    @ApiNotFoundResponse({ description: "POI not found" })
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
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    @ApiNotFoundResponse({ description: "POI not found" })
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
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner role" })
    public translationProgress(@Session() session: UserSession<App.AuthProviderValue>) {
        const $active = fromEvent(this.poiService, `task:${session.user.id}:active`);
        const $progress = fromEvent(this.poiService, `task:${session.user.id}:progress`);
        const $completed = fromEvent(this.poiService, `task:${session.user.id}:completed`);
        const $failed = fromEvent(this.poiService, `task:${session.user.id}:failed`);

        return merge($active, $progress, $completed, $failed).pipe(map(event => ({ data: event })));
    }
}
