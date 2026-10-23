import {
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    HttpCode,
    HttpStatus,
    Inject,
    NotFoundException,
    Param,
    ParseFilePipeBuilder,
    Patch,
    Post,
    Res,
    UploadedFile,
    UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { AllowAnonymous, Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";
import type { Response } from "express";

import { AuthProviderKey } from "@/constants.js";
import { CreateMenuDto, UpdateMenuDto } from "@/modules/menu/dto/index.js";
import { MenuService } from "@/modules/menu/menu.service.js";
import { CreatePoiDto, UpdatePoiDto } from "@/modules/poi/dto/index.js";
import { PoiService } from "@/modules/poi/poi.service.js";

import { RegistrationDto } from "./dto/index.js";
import { OwnerService } from "./owner.service.js";

@Controller("owner")
export class OwnerController {
    constructor(
        @Inject(AuthProviderKey) private readonly authProvider: App.AuthProviderValue,
        private readonly ownerService: OwnerService,
        private readonly menuService: MenuService,
        private readonly poiService: PoiService,
    ) {}

    @AllowAnonymous()
    @Post("registation")
    public async createOwnerRegistration(
        @Res({ passthrough: true }) res: Response,
        @Body() body: RegistrationDto,
    ) {
        const result = await this.authProvider.api.createUser({
            returnHeaders: true,
            body: {
                name: body.name,
                email: body.email,
                password: body.password,
                role: "poiOwner",
            },
        });

        await this.ownerService.createRegistration(result.response.user.id, {
            businessName: body.businessName,
            businessAddress: body.businessAddress,
            businessPhone: body.businessPhone,
        });

        for (const [key, value] of result.headers.entries()) {
            res.setHeader(key, value);
        }

        return result.response;
    }

    @Get("poi")
    @Roles(["poiOwner"])
    public async getPois(@Session() session: UserSession<App.AuthProviderValue>) {
        return this.poiService.getPoisFromOwner(session.user.id);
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
        @UploadedFile(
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

    @Get("menu")
    @Roles(["poiOwner"])
    public async getMenus(@Session() session: UserSession<App.AuthProviderValue>) {
        return this.menuService.getAllByOwner(session.user.id);
    }

    @Get("menu/:id")
    @Roles(["poiOwner"])
    public async getMenuById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
    ) {
        const menu = await this.menuService.getByIdForOwner(id, session.user.id);

        if (!menu) {
            throw new NotFoundException();
        }

        return menu;
    }

    @Post("menu")
    @Roles(["poiOwner"])
    @UseInterceptors(FileInterceptor("image"))
    public async createMenu(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Body() body: CreateMenuDto,
        @UploadedFile(
            new ParseFilePipeBuilder()
                .addFileTypeValidator({ fileType: /^image\/(jpeg|png)$/ })
                .addMaxSizeValidator({ maxSize: 10 * 1024 * 1024 })
                .build({
                    errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                    fileIsRequired: true,
                }),
        )
        image: Express.Multer.File,
    ) {
        if (!session.user.isPoiOwnerVerified) {
            throw new ForbiddenException("User is not verified as a POI owner");
        }

        return this.menuService.create(session.user.id, image, body);
    }

    @Patch("menu/:id")
    @Roles(["poiOwner"])
    public async updateMenu(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
        @Body() body: UpdateMenuDto,
        @UploadedFile(
            new ParseFilePipeBuilder()
                .addFileTypeValidator({ fileType: /^image\/(jpeg|png)$/ })
                .addMaxSizeValidator({ maxSize: 10 * 1024 * 1024 })
                .build({
                    errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                    fileIsRequired: false,
                }),
        )
        image?: Express.Multer.File,
    ) {
        if (!session.user.isPoiOwnerVerified) {
            throw new ForbiddenException("User is not verified as a POI owner");
        }

        const menu = await this.menuService.update(id, session.user.id, body, image);

        if (!menu) {
            throw new NotFoundException();
        }

        return menu;
    }

    @Delete("menu/:id")
    @Roles(["poiOwner"])
    @HttpCode(HttpStatus.NO_CONTENT)
    public async deleteMenu(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
    ) {
        if (!session.user.isPoiOwnerVerified) {
            throw new ForbiddenException("User is not verified as a POI owner");
        }

        const menu = await this.menuService.delete(id, session.user.id);

        if (!menu) {
            throw new NotFoundException();
        }

        return;
    }
}
