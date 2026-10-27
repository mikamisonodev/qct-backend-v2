import {
    Body,
    Controller,
    DefaultValuePipe,
    Get,
    HttpCode,
    HttpStatus,
    NotFoundException,
    Param,
    ParseEnumPipe,
    ParseIntPipe,
    Patch,
    Query,
} from "@nestjs/common";
import {
    ApiNoContentResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiTags,
} from "@nestjs/swagger";
import { Roles } from "@thallesp/nestjs-better-auth";

import {
    adminPoiResponse,
    adminPoiSubmissionResponse,
    ownerRegistrationResponse,
} from "@/common/swagger/response.schemas.js";

import { AdminService } from "./admin.service.js";
import { SubmissionDto, SubmissionStatusFilter } from "./dto/index.js";

@ApiTags("Admin")
@Roles(["admin"])
@Controller("admin")
export class AdminController {
    constructor(private readonly adminService: AdminService) {}

    @Get("/poi/submissions")
    @ApiOperation({
        summary: "Lấy danh sách bài nộp POI",
        description:
            "Lấy danh sách các bài nộp địa điểm du lịch ẩm thực cần duyệt. Yêu cầu quyền admin.",
    })
    @ApiQuery({
        name: "orderBy",
        required: false,
        enum: ["asc", "desc"],
        description: "Thứ tự sắp xếp (mặc định: desc)",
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
    @ApiQuery({
        name: "status",
        required: false,
        enum: SubmissionStatusFilter,
        description: "Trạng thái lọc (mặc định: all)",
    })
    @ApiOkResponse({
        description: "Danh sách bài nộp POI",
        schema: { type: "array", items: adminPoiSubmissionResponse },
    })
    public async getPoiSubmissions(
        @Query("orderBy", new DefaultValuePipe("desc")) orderBy: "asc" | "desc",
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
        @Query(
            "status",
            new DefaultValuePipe(SubmissionStatusFilter.ALL),
            new ParseEnumPipe(SubmissionStatusFilter),
        )
        status: SubmissionStatusFilter,
    ) {
        return this.adminService.getPoiSubmissions(orderBy, limit, offset, status);
    }

    @Get("/poi/submission/:id")
    @ApiOperation({
        summary: "Lấy chi tiết bài nộp POI",
        description: "Lấy thông tin chi tiết của một bài nộp địa điểm du lịch ẩm thực theo ID.",
    })
    @ApiParam({ name: "id", description: "ID của bài nộp POI" })
    @ApiOkResponse({ description: "Chi tiết bài nộp POI", schema: adminPoiResponse })
    public async getPoiSubmission(@Param("id") id: string) {
        const submission = await this.adminService.getPoiSubmission(id);

        if (!submission) {
            throw new NotFoundException(`POI submission with ID ${id} not found`);
        }

        return submission;
    }

    @Patch("/poi/submissions/:id/approve")
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: "Duyệt bài nộp POI",
        description: "Phê duyệt một bài nộp địa điểm du lịch ẩm thực. Có thể kèm ghi chú.",
    })
    @ApiParam({ name: "id", description: "ID của bài nộp POI cần duyệt" })
    @ApiNoContentResponse({ description: "Bài nộp đã được duyệt thành công" })
    public async approvePoiSubmission(@Param("id") id: string, @Body() body: SubmissionDto) {
        await this.adminService.updatePoiSubmissionStatus(id, "approved", body.adminNote);
    }

    @Patch("/poi/submissions/:id/reject")
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: "Từ chối bài nộp POI",
        description: "Từ chối một bài nộp địa điểm du lịch ẩm thực. Có thể kèm ghi chú lý do.",
    })
    @ApiParam({ name: "id", description: "ID của bài nộp POI cần từ chối" })
    @ApiNoContentResponse({ description: "Bài nộp đã bị từ chối" })
    public async rejectPoiSubmission(@Param("id") id: string, @Body() body: SubmissionDto) {
        await this.adminService.updatePoiSubmissionStatus(id, "rejected", body.adminNote);
    }

    @Get("owner/registation")
    @ApiOperation({
        summary: "Lấy danh sách đăng ký chủ quán",
        description: "Lấy danh sách các yêu cầu đăng ký tài khoản chủ quán cần duyệt.",
    })
    @ApiQuery({
        name: "orderBy",
        required: false,
        enum: ["asc", "desc"],
        description: "Thứ tự sắp xếp (mặc định: desc)",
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
    @ApiQuery({
        name: "status",
        required: false,
        enum: SubmissionStatusFilter,
        description: "Trạng thái lọc (mặc định: all)",
    })
    @ApiOkResponse({
        description: "Danh sách đăng ký chủ quán",
        schema: { type: "array", items: ownerRegistrationResponse },
    })
    public async getOwnerRegistations(
        @Query("orderBy", new DefaultValuePipe("desc")) orderBy: "asc" | "desc",
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
        @Query(
            "status",
            new DefaultValuePipe(SubmissionStatusFilter.ALL),
            new ParseEnumPipe(SubmissionStatusFilter),
        )
        status: SubmissionStatusFilter,
    ) {
        return this.adminService.getOwnerRegistations(orderBy, limit, offset, status);
    }

    @Get("owner/registation/:id")
    @ApiOperation({
        summary: "Lấy chi tiết đăng ký chủ quán",
        description: "Lấy thông tin chi tiết của một yêu cầu đăng ký chủ quán theo ID.",
    })
    @ApiParam({ name: "id", description: "ID của yêu cầu đăng ký" })
    @ApiOkResponse({
        description: "Chi tiết đăng ký chủ quán",
        schema: ownerRegistrationResponse,
    })
    public getOwnerRegistation(@Param("id") id: string) {
        return this.adminService.getOwnerRegistation(id);
    }

    @Patch("owner/registation/:id/approve")
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: "Duyệt đăng ký chủ quán",
        description: "Phê duyệt yêu cầu đăng ký tài khoản chủ quán. Có thể kèm ghi chú.",
    })
    @ApiParam({ name: "id", description: "ID của yêu cầu đăng ký cần duyệt" })
    @ApiNoContentResponse({ description: "Đăng ký đã được duyệt thành công" })
    public async approveOwnerRegistation(@Param("id") id: string, @Body() body: SubmissionDto) {
        await this.adminService.updateOwnerRegistrationStatus(id, "approved", body.adminNote);
    }

    @Patch("owner/registation/:id/reject")
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: "Từ chối đăng ký chủ quán",
        description: "Từ chối yêu cầu đăng ký tài khoản chủ quán. Có thể kèm ghi chú lý do.",
    })
    @ApiParam({ name: "id", description: "ID của yêu cầu đăng ký cần từ chối" })
    @ApiNoContentResponse({ description: "Đăng ký đã bị từ chối" })
    public async rejectOwnerRegistation(@Param("id") id: string, @Body() body: SubmissionDto) {
        await this.adminService.updateOwnerRegistrationStatus(id, "rejected", body.adminNote);
    }
}
