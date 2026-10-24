import {
    Body,
    Controller,
    DefaultValuePipe,
    Delete,
    ForbiddenException,
    Get,
    HttpStatus,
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
import { FileInterceptor } from "@nestjs/platform-express";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { CreatePoiDto, UpdatePoiDto } from "@/modules/poi/dto/index.js";
import { PoiService } from "@/modules/poi/poi.service.js";

import { OwnerService } from "../owner.service.js";

@Controller("owner")
export class OwnerPoiController {
    constructor(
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

    // TODO: Handle file uploads for images and menu images, and validate them properly
    @Post("poi")
    @Roles(["poiOwner"])
    @UseInterceptors(FileInterceptor("images"))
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
        if (!session.user.isPoiOwnerVerified) {
            throw new ForbiddenException("User is not verified as a POI owner");
        }

        return this.ownerService.createPoiSubmission(session.user.id, "create", {
            name: body.name,
            description: body.description,
            location: { x: body.location[0], y: body.location[1] },
            action: "create",
            ownerId: session.user.id,
            menuId: body.menuId,
        });
    }

    // TODO: Handle file uploads for images and menu images, and validate them properly
    @Patch("poi/:id")
    @Roles(["poiOwner"])
    public async updatePoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
        @Body() body: UpdatePoiDto,
    ) {
        if (!session.user.isPoiOwnerVerified) {
            throw new ForbiddenException("User is not verified as a POI owner");
        }

        return this.ownerService.createPoiSubmission(session.user.id, "update", {
            location: body.location ? { x: body.location[0], y: body.location[1] } : undefined,
            name: body.name,
            description: body.description,
            action: "update",
            poiId: id,
        });
    }

    @Delete("poi/:id")
    @Roles(["poiOwner"])
    public async deletePoi(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
    ) {
        if (!session.user.isPoiOwnerVerified) {
            throw new ForbiddenException("User is not verified as a POI owner");
        }

        return this.ownerService.createPoiSubmission(session.user.id, "delete", {
            action: "delete",
            poiId: id,
        });
    }

    @Roles(["poiOwner"])
    @Sse("poi/translation-task")
    public poiTranslationTaskStream(@Session() session: UserSession<App.AuthProviderValue>) {
        return this.poiService.getPoiTranslationTaskStream(session.user.id);
    }
}
