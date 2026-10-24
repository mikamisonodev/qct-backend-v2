import {
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    HttpCode,
    HttpStatus,
    NotFoundException,
    Param,
    ParseFilePipeBuilder,
    Patch,
    Post,
    Sse,
    UploadedFile,
    UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { CreateMenuDto, UpdateMenuDto } from "@/modules/menu/dto/index.js";
import { MenuService } from "@/modules/menu/menu.service.js";

@Controller("owner")
export class OwnerMenuController {
    constructor(private readonly menuService: MenuService) {}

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

    @Roles(["poiOwner"])
    @Sse("menu/translation-task")
    public menuTranslationTaskStream(@Session() session: UserSession<App.AuthProviderValue>) {
        return this.menuService.getMenuTranslationTaskStream(session.user.id);
    }
}
