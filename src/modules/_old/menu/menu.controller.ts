import {
    Controller,
    DefaultValuePipe,
    Get,
    NotFoundException,
    Param,
    ParseIntPipe,
    Query,
} from "@nestjs/common";
import {
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiTags,
} from "@nestjs/swagger";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";

import {
    menuDetailResponse,
    menuSummaryResponse,
    poiSummaryResponse,
} from "@/common/swagger/response.schemas.js";

import { MenuService } from "./menu.service.js";

@ApiTags("Menu")
@Controller("menu")
export class MenuController {
    constructor(private readonly menuService: MenuService) {}

    @Get()
    @AllowAnonymous()
    @ApiOperation({
        summary: "Lấy danh sách thực đơn",
        description: "Lấy danh sách tất cả thực đơn công khai với phân trang.",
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
        description: "Danh sách thực đơn",
        schema: { type: "array", items: menuSummaryResponse },
    })
    public getAll(
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.menuService.getAll(limit, offset);
    }

    @Get(":id")
    @AllowAnonymous()
    @ApiOperation({
        summary: "Lấy chi tiết thực đơn",
        description: "Lấy thông tin chi tiết của một thực đơn theo ID.",
    })
    @ApiParam({ name: "id", description: "ID của thực đơn" })
    @ApiOkResponse({ description: "Chi tiết thực đơn", schema: menuDetailResponse })
    @ApiNotFoundResponse({ description: "Không tìm thấy thực đơn" })
    public async getById(@Param("id") id: string) {
        const result = await this.menuService.getById(id);

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }

    @AllowAnonymous()
    @Get(":id/pois")
    @ApiOperation({
        summary: "Lấy danh sách POI theo thực đơn",
        description: "Lấy danh sách các địa điểm du lịch ẩm thực liên kết với thực đơn.",
    })
    @ApiParam({ name: "id", description: "ID của thực đơn" })
    @ApiOkResponse({
        description: "Danh sách POI liên kết với thực đơn",
        schema: { type: "array", items: poiSummaryResponse },
    })
    @ApiNotFoundResponse({ description: "Không tìm thấy POI nào cho thực đơn này" })
    public async getPoisByMenuId(@Param("id") id: string) {
        const result = await this.menuService.getPoisByMenuId(id);

        if (!result.length) {
            throw new NotFoundException();
        }

        return result;
    }
}
