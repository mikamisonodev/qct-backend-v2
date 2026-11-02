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
import {
    ApiBody,
    ApiConsumes,
    ApiCreatedResponse,
    ApiNoContentResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiTags,
} from "@nestjs/swagger";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";

import {
    createdPoiResponse,
    ownerPoiDetailResponse,
    ownerPoiResponse,
    ownerPoiSubmissionDetailResponse,
    ownerPoiSubmissionResponse,
    progressEventResponse,
} from "@/common/swagger/response.schemas.js";
import { DatabaseProviderKey } from "@/constants.js";
import { OwnerService } from "@/modules/_old/owner/owner.service.js";
import { CreatePoiDto, UpdatePoiDto } from "@/modules/_old/poi/dto/index.js";
import { PoiService } from "@/modules/_old/poi/poi.service.js";

@ApiTags("Owner - POI")
@Controller("owner/poi")
export class OwnerPoiController {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        private readonly ownerService: OwnerService,
        private readonly poiService: PoiService,
    ) {}

    @Get("submission")
    @Roles(["poiOwner"])
    @ApiOperation({
        summary: "Lấy danh sách bài nộp POI",
        description: "Lấy danh sách các bài nộp POI của chủ quán đang đăng nhập.",
    })
    @ApiQuery({
        name: "limit",
        required: false,
        type: Number,
        description: "Số lượng kết quả mỗi trang (mặc định: 10)",
    })
    @ApiQuery({
        name: "offset",
        required: false,
        type: Number,
        description: "Vị trí bắt đầu lấy kết quả (mặc định: 0)",
    })
    @ApiOkResponse({
        description: "Danh sách bài nộp POI",
        schema: { type: "array", items: ownerPoiSubmissionResponse },
    })
    public async getPoiSubmissions(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.ownerService.getPoiSubmissions(session.user.id, limit, offset);
    }

    @Get("submission/:id")
    @Roles(["poiOwner"])
    @ApiOperation({
        summary: "Lấy chi tiết bài nộp POI",
        description: "Lấy thông tin chi tiết bài nộp POI của chủ quán theo ID.",
    })
    @ApiParam({ name: "id", description: "ID của bài nộp POI" })
    @ApiOkResponse({
        description: "Chi tiết bài nộp POI",
        schema: ownerPoiSubmissionDetailResponse,
    })
    @ApiNotFoundResponse({ description: "Không tìm thấy bài nộp POI" })
    public async getPoiSubmissionById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id") submissionId: string,
    ) {
        const submission = await this.ownerService.getPoiSubmissionById(
            session.user.id,
            submissionId,
        );

        if (!submission) {
            throw new NotFoundException();
        }

        return submission;
    }

    @Get()
    @Roles(["poiOwner"])
    @ApiOperation({
        summary: "Lấy danh sách POI của chủ quán",
        description:
            "Lấy danh sách các địa điểm du lịch ẩm thực thuộc sở hữu của chủ quán đang đăng nhập.",
    })
    @ApiQuery({
        name: "limit",
        required: false,
        type: Number,
        description: "Số lượng kết quả mỗi trang (mặc định: 10)",
    })
    @ApiQuery({
        name: "offset",
        required: false,
        type: Number,
        description: "Vị trí bắt đầu lấy kết quả (mặc định: 0)",
    })
    @ApiOkResponse({
        description: "Danh sách POI của chủ quán",
        schema: { type: "array", items: ownerPoiResponse },
    })
    public async getPois(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.poiService.getPoisFromOwner(session.user.id, limit, offset);
    }

    @Get(":id")
    @Roles(["poiOwner"])
    @ApiOperation({
        summary: "Lấy chi tiết POI theo ID",
        description: "Lấy thông tin chi tiết một địa điểm du lịch ẩm thực của chủ quán theo ID.",
    })
    @ApiParam({ name: "id", description: "ID của địa điểm" })
    @ApiOkResponse({ description: "Chi tiết POI", schema: ownerPoiDetailResponse })
    @ApiNotFoundResponse({ description: "Không tìm thấy địa điểm" })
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

    @Post()
    @Roles(["poiOwner"])
    @UseInterceptors(FilesInterceptor("images", 10))
    @ApiOperation({
        summary: "Tạo địa điểm mới",
        description:
            "Tạo một địa điểm du lịch ẩm thực mới với ảnh. Hỗ trợ tối đa 10 file JPEG/PNG, mỗi file tối đa 10MB.",
    })
    @ApiConsumes("multipart/form-data")
    @ApiBody({
        description: "Dữ liệu địa điểm kèm file ảnh",
        schema: {
            type: "object",
            required: ["name", "description", "location"],
            properties: {
                name: {
                    type: "string",
                    description: "Tên địa điểm",
                    example: "Quán Cơm Tấm Bụi Sài Gòn",
                },
                description: {
                    type: "string",
                    description: "Mô tả địa điểm",
                    example: "Quán cơm tấm nổi tiếng với sườn nướng than hoa",
                },
                latitude: { type: "number", description: "Vĩ độ của địa điểm", example: 10.7578 },
                longitude: {
                    type: "number",
                    description: "Kinh độ của địa điểm",
                    example: 106.7004,
                },
                menuId: { type: "string", description: "ID thực đơn liên kết (tùy chọn)" },
                geofenceRadius: {
                    type: "number",
                    description: "Bán kính vùng địa lý quanh địa điểm (tính bằng mét)",
                    minimum: 1,
                    example: 30,
                },
                images: {
                    type: "array",
                    items: { type: "string", format: "binary" },
                    description: "Ảnh địa điểm (JPEG/PNG, tối đa 10 ảnh, mỗi ảnh tối đa 10MB)",
                },
            },
        },
    })
    @ApiCreatedResponse({
        description: "Địa điểm đã được tạo thành công",
        schema: createdPoiResponse,
    })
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
        const result = await this.poiService.create(session.user.id, body, images);

        await this.ownerService.createPoiSubmission(session.user.id, "activation", result.id);

        return result;
    }

    @Patch(":id")
    @Roles(["poiOwner"])
    @UseInterceptors(FilesInterceptor("images", 10))
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: "Cập nhật địa điểm",
        description:
            "Cập nhật thông tin địa điểm. Nếu địa điểm đang hoạt động (isActive), sẽ tạo bài nộp chờ duyệt thay vì cập nhật trực tiếp.",
    })
    @ApiConsumes("multipart/form-data")
    @ApiParam({ name: "id", description: "ID của địa điểm cần cập nhật" })
    @ApiBody({
        description: "Dữ liệu cập nhật địa điểm (tất cả trường đều tùy chọn)",
        schema: {
            type: "object",
            properties: {
                name: { type: "string", description: "Tên địa điểm" },
                description: { type: "string", description: "Mô tả địa điểm" },
                latitude: { type: "number", description: "Vĩ độ của địa điểm" },
                longitude: { type: "number", description: "Kinh độ của địa điểm" },
                menuId: { type: "string", description: "ID thực đơn liên kết" },
                geofenceRadius: {
                    type: "number",
                    description: "Bán kính vùng địa lý quanh địa điểm (tính bằng mét)",
                    minimum: 1,
                    example: 30,
                },
                audioPriority: {
                    type: "number",
                    description: "Mức ưu tiên phát âm thanh",
                    minimum: 0,
                },
                removedImages: {
                    type: "array",
                    items: { type: "string" },
                    description: "Danh sách URL ảnh cần xóa",
                },
                images: {
                    type: "array",
                    items: { type: "string", format: "binary" },
                    description: "Ảnh mới (JPEG/PNG, tối đa 10 ảnh, mỗi ảnh tối đa 10MB)",
                },
            },
        },
    })
    @ApiNoContentResponse({ description: "Địa điểm đã được cập nhật hoặc bài nộp đã được tạo" })
    @ApiNotFoundResponse({ description: "Không tìm thấy địa điểm" })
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
                location:
                    body.latitude && body.longitude
                        ? { x: body.latitude, y: body.longitude }
                        : undefined,
                audioPriority: body.audioPriority,
                geofenceRadius: body.geofenceRadius,
                menuId: body.menuId,
            });
        } else {
            await this.poiService.update(id, session.user.id, body, images);
        }
    }

    @Delete(":id")
    @Roles(["poiOwner"])
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: "Xóa địa điểm",
        description:
            "Xóa một địa điểm. Nếu địa điểm đang hoạt động (isActive), sẽ tạo bài nộp xóa chờ duyệt.",
    })
    @ApiParam({ name: "id", description: "ID của địa điểm cần xóa" })
    @ApiNoContentResponse({ description: "Địa điểm đã được xóa hoặc bài nộp xóa đã được tạo" })
    @ApiNotFoundResponse({ description: "Không tìm thấy địa điểm" })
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
    @Sse("event/translation")
    @ApiOperation({
        summary: "Stream trạng thái dịch POI",
        description:
            "Kết nối SSE để theo dõi tiến trình dịch thông tin địa điểm sang các ngôn ngữ khác.",
    })
    @ApiOkResponse({
        description: "SSE stream trạng thái dịch thuật",
        content: {
            "text/event-stream": {
                schema: { type: "object", properties: { data: progressEventResponse } },
            },
        },
    })
    public poiTranslationTaskStream(@Session() session: UserSession<App.AuthProviderValue>) {
        return this.poiService.getPoiTranslationTaskStream(session.user.id);
    }
}
