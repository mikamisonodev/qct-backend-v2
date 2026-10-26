import {
    Body,
    Controller,
    Delete,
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
import {
    ApiBody,
    ApiConsumes,
    ApiCreatedResponse,
    ApiNoContentResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiTags,
} from "@nestjs/swagger";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { CreateMenuDto, UpdateMenuDto } from "@/modules/menu/dto/index.js";
import { MenuService } from "@/modules/menu/menu.service.js";

@ApiTags("Owner - Menu")
@Controller("owner")
export class OwnerMenuController {
    constructor(private readonly menuService: MenuService) {}

    @Get("menu")
    @Roles(["poiOwner"])
    @ApiOperation({
        summary: "Lấy danh sách thực đơn của chủ quán",
        description: "Lấy tất cả thực đơn thuộc sở hữu của chủ quán đang đăng nhập.",
    })
    @ApiOkResponse({ description: "Danh sách thực đơn của chủ quán" })
    public async getMenus(@Session() session: UserSession<App.AuthProviderValue>) {
        return this.menuService.getAllByOwner(session.user.id);
    }

    @Get("menu/:id")
    @Roles(["poiOwner"])
    @ApiOperation({
        summary: "Lấy chi tiết thực đơn theo ID",
        description: "Lấy thông tin chi tiết thực đơn của chủ quán theo ID.",
    })
    @ApiParam({ name: "id", description: "ID của thực đơn" })
    @ApiOkResponse({ description: "Chi tiết thực đơn" })
    @ApiNotFoundResponse({ description: "Không tìm thấy thực đơn" })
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
    @ApiOperation({
        summary: "Tạo thực đơn mới",
        description: "Tạo một thực đơn mới với ảnh đại diện. Hỗ trợ file JPEG/PNG, tối đa 10MB.",
    })
    @ApiConsumes("multipart/form-data")
    @ApiBody({
        description: "Dữ liệu thực đơn kèm file ảnh",
        schema: {
            type: "object",
            required: ["name", "address", "description", "image"],
            properties: {
                name: { type: "string", description: "Tên thực đơn", example: "Phở Bò Tái Chín" },
                address: {
                    type: "string",
                    description: "Địa chỉ quán",
                    example: "123 Đường Nguyễn Tất Thành, Quận 4",
                },
                description: {
                    type: "string",
                    description: "Mô tả thực đơn",
                    example: "Phở bò truyền thống",
                },
                image: {
                    type: "string",
                    format: "binary",
                    description: "Ảnh đại diện (JPEG/PNG, tối đa 10MB)",
                },
            },
        },
    })
    @ApiCreatedResponse({ description: "Thực đơn đã được tạo thành công" })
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
        return this.menuService.create(session.user.id, image, body);
    }

    @Patch("menu/:id")
    @Roles(["poiOwner"])
    @UseInterceptors(FileInterceptor("image"))
    @ApiOperation({
        summary: "Cập nhật thực đơn",
        description:
            "Cập nhật thông tin thực đơn. Có thể thay đổi ảnh đại diện (JPEG/PNG, tối đa 10MB).",
    })
    @ApiConsumes("multipart/form-data")
    @ApiParam({ name: "id", description: "ID của thực đơn cần cập nhật" })
    @ApiBody({
        description: "Dữ liệu cập nhật thực đơn (tất cả trường đều tùy chọn)",
        schema: {
            type: "object",
            properties: {
                name: { type: "string", description: "Tên thực đơn" },
                address: { type: "string", description: "Địa chỉ quán" },
                description: { type: "string", description: "Mô tả thực đơn" },
                image: {
                    type: "string",
                    format: "binary",
                    description: "Ảnh đại diện mới (JPEG/PNG, tối đa 10MB)",
                },
            },
        },
    })
    @ApiOkResponse({ description: "Thực đơn đã được cập nhật" })
    @ApiNotFoundResponse({ description: "Không tìm thấy thực đơn" })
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
        const menu = await this.menuService.update(id, session.user.id, body, image);

        if (!menu) {
            throw new NotFoundException();
        }

        return menu;
    }

    @Delete("menu/:id")
    @Roles(["poiOwner"])
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: "Xóa thực đơn",
        description: "Xóa thực đơn của chủ quán theo ID.",
    })
    @ApiParam({ name: "id", description: "ID của thực đơn cần xóa" })
    @ApiNoContentResponse({ description: "Thực đơn đã được xóa thành công" })
    @ApiNotFoundResponse({ description: "Không tìm thấy thực đơn" })
    public async deleteMenu(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") id: string,
    ) {
        const menu = await this.menuService.delete(id, session.user.id);

        if (!menu) {
            throw new NotFoundException();
        }

        return;
    }

    @Roles(["poiOwner"])
    @Sse("menu/translation-task")
    @ApiOperation({
        summary: "Stream trạng thái dịch thực đơn",
        description: "Kết nối SSE để theo dõi tiến trình dịch thực đơn sang các ngôn ngữ khác.",
    })
    @ApiOkResponse({ description: "SSE stream trạng thái dịch thuật" })
    public menuTranslationTaskStream(@Session() session: UserSession<App.AuthProviderValue>) {
        return this.menuService.getMenuTranslationTaskStream(session.user.id);
    }
}
