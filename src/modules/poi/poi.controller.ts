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
import { AllowAnonymous, Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { fromEvent, merge } from "rxjs";

import { Role } from "@/constants.js";

import { CreatePoiDto, UpdatePoiDto } from "./dto/index.js";
import { PoiService } from "./poi.service.js";

@Controller("poi")
export class PoiController {
    constructor(private readonly poiService: PoiService) {}

    @Get()
    @AllowAnonymous()
    public async getAll(
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.poiService.getAll(limit, offset, true);
    }

    @Get(":id")
    @AllowAnonymous()
    public async getById(@Param("id", ParseUUIDPipe) id: string) {
        const result = await this.poiService.getById(id, true);

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }

    @Post()
    @Roles([Role.POIOwner])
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
    @HttpCode(HttpStatus.OK)
    public async activationRequest(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.poiService.activationRequest(session.user.id, id);
    }

    @Patch(":id")
    @Roles([Role.POIOwner])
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
    public async delete(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.poiService.delete(session.user.id, id);
    }

    @Sse("translation/event")
    @Roles([Role.POIOwner])
    public translationProgress(@Session() session: UserSession<App.AuthProviderValue>) {
        const $active = fromEvent(this.poiService, `task:${session.user.id}:active`);
        const $progress = fromEvent(this.poiService, `task:${session.user.id}:progress`);
        const $completed = fromEvent(this.poiService, `task:${session.user.id}:completed`);
        const $failed = fromEvent(this.poiService, `task:${session.user.id}:failed`);

        return merge($active, $progress, $completed, $failed);
    }
}
