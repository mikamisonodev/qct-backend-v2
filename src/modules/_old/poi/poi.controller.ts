import {
    Controller,
    DefaultValuePipe,
    Get,
    NotFoundException,
    Param,
    ParseFloatPipe,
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
    nearbyPoiResponse,
    poiDetailResponse,
    poiSummaryResponse,
} from "@/common/swagger/response.schemas.js";

import { PoiService } from "./poi.service.js";

@ApiTags("POI")
@Controller("poi")
export class PoiController {
    constructor(private readonly poiService: PoiService) {}

    @Get()
    @AllowAnonymous()
    @ApiOperation({
        summary: "Lấy danh sách địa điểm",
        description: "Lấy danh sách tất cả địa điểm du lịch ẩm thực đang hoạt động với phân trang.",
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
        description: "Danh sách địa điểm du lịch ẩm thực",
        schema: { type: "array", items: poiSummaryResponse },
    })
    public async getAllActive(
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.poiService.getAll(limit, offset);
    }

    @AllowAnonymous()
    @Get(":id")
    @ApiOperation({
        summary: "Lấy chi tiết địa điểm",
        description: "Lấy thông tin chi tiết của một địa điểm du lịch ẩm thực theo ID.",
    })
    @ApiParam({ name: "id", description: "ID của địa điểm" })
    @ApiOkResponse({ description: "Chi tiết địa điểm du lịch ẩm thực", schema: poiDetailResponse })
    @ApiNotFoundResponse({ description: "Không tìm thấy địa điểm" })
    public async getById(@Param("id") id: string) {
        const result = await this.poiService.getById(id);

        if (!result) {
            throw new NotFoundException();
        }

        return result;
    }

    @AllowAnonymous()
    @Get("nearby")
    @ApiOperation({
        summary: "Tìm địa điểm lân cận",
        description:
            "Tìm kiếm các địa điểm du lịch ẩm thực trong bán kính xung quanh tọa độ cho trước.",
    })
    @ApiQuery({
        name: "lat",
        required: true,
        type: Number,
        description: "Vĩ độ (latitude)",
        example: 10.7578,
    })
    @ApiQuery({
        name: "lng",
        required: true,
        type: Number,
        description: "Kinh độ (longitude)",
        example: 106.7004,
    })
    @ApiQuery({
        name: "radius",
        required: true,
        type: Number,
        description: "Bán kính tìm kiếm (mét)",
        example: 1000,
    })
    @ApiOkResponse({
        description: "Danh sách địa điểm lân cận",
        schema: { type: "array", items: nearbyPoiResponse },
    })
    public async getNearby(
        @Query("lat", ParseFloatPipe) lat: number,
        @Query("lng", ParseFloatPipe) lng: number,
        @Query("radius", ParseIntPipe) radius: number,
    ) {
        return this.poiService.getNearby(lat, lng, radius);
    }
}
