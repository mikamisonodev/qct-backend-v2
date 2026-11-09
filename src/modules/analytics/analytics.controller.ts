import { Controller, Get, Param, ParseUUIDPipe, Query } from "@nestjs/common";
import {
    ApiBadRequestResponse,
    ApiCookieAuth,
    ApiForbiddenResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiTags,
    ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { AnalyticsResponseDto, PoiListenAnalyticsResponseDto } from "@/common/swagger.js";
import { Role } from "@/constants.js";

import { AnalyticsService } from "./analytics.service.js";
import { AnalyticsQueryDto, PoiListenAnalyticsQueryDto } from "./dto/index.js";

@Controller("analytics")
@ApiTags("Analytics")
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) {}

    @Get("poi/:id/visit")
    @Roles([Role.POIOwner, Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({
        summary: "Get POI visit count analytics",
        description:
            "Get POI visit count breakdown by each hour in a day (period=day), each day in a month (period=month), or each month in a year (period=year).",
    })
    @ApiParam({ name: "id", format: "uuid", description: "POI ID" })
    @ApiOkResponse({ type: AnalyticsResponseDto })
    @ApiBadRequestResponse({ description: "Invalid query parameters" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner or Admin role" })
    @ApiNotFoundResponse({ description: "POI not found" })
    public async getPoiVisitAnalytics(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
        @Query() query: AnalyticsQueryDto,
    ) {
        return this.analyticsService.getPoiVisitAnalytics(
            id,
            query,
            session.user.role !== Role.Admin ? session.user.id : undefined,
        );
    }

    @Get("poi/:id/listen")
    @Roles([Role.POIOwner, Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({
        summary: "Get POI localization listen count analytics",
        description:
            "Get POI localization audio listen count breakdown by each hour in a day (period=day), each day in a month (period=month), or each month in a year (period=year), with per-language breakdown and optional language filter.",
    })
    @ApiParam({ name: "id", format: "uuid", description: "POI ID" })
    @ApiOkResponse({ type: PoiListenAnalyticsResponseDto })
    @ApiBadRequestResponse({ description: "Invalid query parameters" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner or Admin role" })
    @ApiNotFoundResponse({ description: "POI not found" })
    public async getPoiListenAnalytics(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
        @Query() query: PoiListenAnalyticsQueryDto,
    ) {
        return this.analyticsService.getPoiListenAnalytics(
            id,
            query,
            session.user.role !== Role.Admin ? session.user.id : undefined,
        );
    }

    @Get("menu/:id/visit")
    @Roles([Role.POIOwner, Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({
        summary: "Get menu visit count analytics",
        description:
            "Get menu visit count breakdown by each hour in a day (period=day), each day in a month (period=month), or each month in a year (period=year).",
    })
    @ApiParam({ name: "id", format: "uuid", description: "Menu ID" })
    @ApiOkResponse({ type: AnalyticsResponseDto })
    @ApiBadRequestResponse({ description: "Invalid query parameters" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner or Admin role" })
    @ApiNotFoundResponse({ description: "Menu not found" })
    public async getMenuVisitAnalytics(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
        @Query() query: AnalyticsQueryDto,
    ) {
        return this.analyticsService.getMenuVisitAnalytics(
            id,
            query,
            session.user.role !== Role.Admin ? session.user.id : undefined,
        );
    }
}
