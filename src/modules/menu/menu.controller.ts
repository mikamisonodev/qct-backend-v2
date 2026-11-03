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
    UploadedFile,
    UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { AllowAnonymous, Roles, type UserSession } from "@thallesp/nestjs-better-auth";
import { fromEvent, merge } from "rxjs";

import { Role } from "@/constants.js";

import { CreateMenuDto, UpdateMenuDto } from "./dto/index.js";
import { MenuService } from "./menu.service.js";

@Controller("menu")
export class MenuController {
    constructor(private readonly menuService: MenuService) {}

    @Get()
    @AllowAnonymous()
    public getAll(
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
    ) {
        return this.menuService.getAll(limit, offset);
    }

    @Get(":id")
    @AllowAnonymous()
    public async getById(@Param("id", ParseUUIDPipe) id: string) {
        const result = await this.menuService.getById(id);

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }

    @Post()
    @Roles([Role.POIOwner])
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
    public async delete(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.menuService.delete(session.user.id, id);
    }

    @Sse("translation/event")
    @Roles([Role.POIOwner])
    public translationProgress(@Session() session: UserSession<App.AuthProviderValue>) {
        const $active = fromEvent(this.menuService, `task:${session.user.id}:active`);
        const $progress = fromEvent(this.menuService, `task:${session.user.id}:progress`);
        const $completed = fromEvent(this.menuService, `task:${session.user.id}:completed`);
        const $failed = fromEvent(this.menuService, `task:${session.user.id}:failed`);

        return merge($active, $progress, $completed, $failed);
    }
}
