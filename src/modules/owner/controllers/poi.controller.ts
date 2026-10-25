import {
    Body,
    Controller,
    DefaultValuePipe,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Inject,
    NotFoundException,
    Param,
    ParseFilePipeBuilder,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    Sse,
    UploadedFiles,
    UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { DatabaseProviderKey } from "@/constants.js";
import { OwnerService } from "@/modules/owner/owner.service.js";
import { CreatePoiDto, UpdatePoiDto } from "@/modules/poi/dto/index.js";
import { PoiService } from "@/modules/poi/poi.service.js";

@Controller("owner")
export class OwnerPoiController {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        private readonly ownerService: OwnerService,
        private readonly poiService: PoiService,
    ) {}

    @Get("poi")
    @Roles(["poiOwner"])
    public async getPois(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.poiService.getPoisFromOwner(session.user.id, limit, offset);
    }

    @Get("poi/:id")
    @Roles(["poiOwner"])
    public async getPoiById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
    ) {
        const poi = await this.poiService.getPoiFromOwnerById(session.user.id, id);

        if (!poi) {
            throw new NotFoundException();
        }

        return poi;
    }

    @Post("poi")
    @Roles(["poiOwner"])
    @UseInterceptors(FilesInterceptor("images", 10))
    public async createPoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Body() body: CreatePoiDto,
        @UploadedFiles(
            new ParseFilePipeBuilder()
                .addFileTypeValidator({ fileType: /^image\/(jpeg|png)$/ })
                .addMaxSizeValidator({ maxSize: 10 * 1024 * 1024 })
                .build({
                    errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                    fileIsRequired: false,
                }),
        )
        images: Express.Multer.File[],
    ) {
        return this.poiService.create(session.user.id, body, images);
    }

    @Patch("poi/:id")
    @Roles(["poiOwner"])
    @UseInterceptors(FilesInterceptor("images", 10))
    @HttpCode(HttpStatus.NO_CONTENT)
    public async updatePoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
        @Body() body: UpdatePoiDto,
        @UploadedFiles(
            new ParseFilePipeBuilder()
                .addFileTypeValidator({ fileType: /^image\/(jpeg|png)$/ })
                .addMaxSizeValidator({ maxSize: 10 * 1024 * 1024 })
                .build({
                    errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                    fileIsRequired: false,
                }),
        )
        images: Express.Multer.File[],
    ) {
        const poi = await this.db.query.poi.findFirst({
            where: { id, ownerId: session.user.id },
            columns: {
                isActive: true,
            },
        });

        if (!poi) throw new NotFoundException();

        if (poi.isActive) {
            await this.ownerService.createPoiSubmission(session.user.id, "update", id, {
                addedImages: await this.poiService.enqueueImageUploads(id, images),
                removedImages: body.removedImages,
                name: body.name,
                description: body.description,
                location: body.location ? { x: body.location[0], y: body.location[1] } : undefined,
                audioPriority: body.audioPriority,
                menuId: body.menuId,
            });
        } else {
            await this.poiService.update(id, session.user.id, body, images);
        }
    }

    @Delete("poi/:id")
    @Roles(["poiOwner"])
    @HttpCode(HttpStatus.NO_CONTENT)
    public async deletePoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
    ) {
        const poi = await this.db.query.poi.findFirst({
            where: { id, ownerId: session.user.id },
            columns: {
                isActive: true,
            },
        });

        if (!poi) throw new NotFoundException();

        if (poi.isActive) {
            await this.ownerService.createPoiSubmission(session.user.id, "delete", id);
        } else {
            await this.poiService.delete(id, session.user.id);
        }
    }

    @Roles(["poiOwner"])
    @Sse("poi/translation-task")
    public poiTranslationTaskStream(@Session() session: UserSession<App.AuthProviderValue>) {
        return this.poiService.getPoiTranslationTaskStream(session.user.id);
    }
}
