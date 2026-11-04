import {
    BadRequestException,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    ParseFilePipeBuilder,
    Patch,
    UploadedFile,
    UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { UserService } from "./user.service.js";

@Controller("user")
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Get("@me")
    public getCurrentUser(@Session() session: UserSession<App.AuthProviderValue>) {
        return session.user;
    }

    @Patch("@me/avatar")
    @UseInterceptors(FileInterceptor("avatar"))
    public async updateCurrentUserAvatar(
        @Session() session: UserSession<App.AuthProviderValue>,
        @UploadedFile(
            new ParseFilePipeBuilder()
                .addMaxSizeValidator({ maxSize: 5 * 1024 * 1024 })
                .addFileTypeValidator({ fileType: /image\/(jpeg|png)$/ })
                .build({ fileIsRequired: true }),
        )
        avatar: Express.Multer.File,
    ) {
        return this.userService.updateCurrentUserAvatar(
            session.user.id,
            avatar,
            session.user.image,
        );
    }

    @Delete("@me/avatar")
    @HttpCode(HttpStatus.NO_CONTENT)
    public async deleteCurrentUserAvatar(@Session() session: UserSession<App.AuthProviderValue>) {
        if (!session.user.image) {
            throw new BadRequestException("User does not have an avatar to delete.");
        }

        return this.userService.deleteCurrentUserAvatar(session.user.id, session.user.image);
    }
}
