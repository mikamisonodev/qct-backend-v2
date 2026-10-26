import {
    Body,
    Controller,
    DefaultValuePipe,
    Get,
    ParseIntPipe,
    Post,
    Query,
    Sse,
} from "@nestjs/common";
import {
    ApiCreatedResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiQuery,
    ApiTags,
} from "@nestjs/swagger";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { fromEvent } from "rxjs";

import {
    notificationResponse,
    ownerRegistrationDetailResponse,
} from "@/common/swagger/response.schemas.js";

import { RegistrationDto } from "./dto/index.js";
import { OwnerService } from "./owner.service.js";

@ApiTags("Owner")
@Controller("owner")
export class OwnerController {
    constructor(private readonly ownerService: OwnerService) {}

    @Get("registation")
    @ApiOperation({
        summary: "Lấy thông tin đăng ký chủ quán",
        description: "Lấy thông tin đăng ký của chủ quán theo ID.",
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
        description: "Thông tin đăng ký chủ quán",
        schema: { type: "array", items: ownerRegistrationDetailResponse },
    })
    @ApiNotFoundResponse({ description: "Không tìm thấy đăng ký chủ quán" })
    public async getOwnerRegistration(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return await this.ownerService.getRegistration(session.user.id, limit, offset);
    }

    @Post("registation")
    @ApiOperation({
        summary: "Đăng ký chủ quán",
        description: "Tạo yêu cầu đăng ký chủ quán mới với thông tin doanh nghiệp.",
    })
    @ApiCreatedResponse({ description: "Yêu cầu đăng ký đã được tạo thành công" })
    public async createOwnerRegistration(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Body() body: RegistrationDto,
    ) {
        await this.ownerService.createRegistration(session.user.id, {
            businessName: body.businessName,
            businessAddress: body.businessAddress,
            businessPhone: body.businessPhone,
        });
    }

    @Get("notification")
    @ApiOperation({
        summary: "Lấy danh sách thông báo",
        description: "Lấy danh sách thông báo của chủ quán với phân trang.",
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
        description: "Danh sách thông báo",
        schema: { type: "array", items: notificationResponse },
    })
    public async getNotifications(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.ownerService.getNotifications(session.user.id, limit, offset);
    }

    @Sse("notification/stream")
    @ApiOperation({
        summary: "Stream thông báo thời gian thực",
        description:
            "Kết nối SSE (Server-Sent Events) để nhận thông báo thời gian thực cho chủ quán.",
    })
    @ApiOkResponse({
        description: "SSE stream thông báo",
        content: {
            "text/event-stream": {
                schema: { type: "object", properties: { data: notificationResponse } },
            },
        },
    })
    public receiveNotification(@Session() session: UserSession<App.AuthProviderValue>) {
        return fromEvent(this.ownerService, `notification:${session.user.id}`);
    }
}
