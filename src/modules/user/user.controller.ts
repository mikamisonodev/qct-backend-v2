import {
    BadRequestException,
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    ParseFilePipeBuilder,
    Patch,
    UploadedFile,
    UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
    ApiBadRequestResponse,
    ApiBody,
    ApiConsumes,
    ApiCookieAuth,
    ApiNoContentResponse,
    ApiOkResponse,
    ApiOperation,
    ApiTags,
    ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { AvatarResponseDto } from "@/common/swagger.js";

import { UserService } from "./user.service.js";

@Controller("user")
@ApiTags("User")
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Patch("@me/avatar")
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Update the current user's avatar" })
    @ApiConsumes("multipart/form-data")
    @ApiBody({
        schema: {
            type: "object",
            required: ["avatar"],
            properties: { avatar: { type: "string", format: "binary" } },
        },
    })
    @ApiOkResponse({ type: AvatarResponseDto })
    @ApiBadRequestResponse({ description: "Invalid file format or file size exceeds 5MB" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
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
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Delete the current user's avatar" })
    @ApiNoContentResponse({ description: "Avatar deleted successfully" })
    @ApiBadRequestResponse({ description: "User does not have an avatar to delete" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    public async deleteCurrentUserAvatar(@Session() session: UserSession<App.AuthProviderValue>) {
        if (!session.user.image) {
            throw new BadRequestException("User does not have an avatar to delete.");
        }

        return this.userService.deleteCurrentUserAvatar(session.user.id, session.user.image);
    }
}
