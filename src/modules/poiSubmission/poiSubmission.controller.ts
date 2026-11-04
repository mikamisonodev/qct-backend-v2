import {
    Body,
    Controller,
    DefaultValuePipe,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseEnumPipe,
    ParseIntPipe,
    ParseUUIDPipe,
    Post,
    Query,
} from "@nestjs/common";
import {
    ApiCookieAuth,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from "@nestjs/swagger";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { AdminSubmissionResponseDto, SubmissionResponseDto } from "@/common/swagger.js";
import { Role, SubmissionStatus } from "@/constants.js";
import { AdminNoteDto } from "@/modules/owner/dto/admin-note.dto.js";

import { PoiSubmissionService } from "./poiSubmission.service.js";

@Controller("submissions")
@ApiTags("Submissions")
export class PoiSubmissionController {
    constructor(private readonly poiSubmissionService: PoiSubmissionService) {}

    @Get()
    @Roles([Role.POIOwner, Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "List POI activation submissions" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0 })
    @ApiQuery({ name: "status", enum: SubmissionStatus, required: false })
    @ApiOkResponse({ type: [AdminSubmissionResponseDto] })
    public async getAllSubmission(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
        @Query("offset", new DefaultValuePipe(0), ParseIntPipe) offset: number,
        @Query(
            "status",
            new DefaultValuePipe(SubmissionStatus.Pending),
            new ParseEnumPipe(SubmissionStatus),
        )
        status: SubmissionStatus,
    ) {
        return this.poiSubmissionService.getAllSubmission(limit, offset, status, session.user.id);
    }

    @Get(":id")
    @Roles([Role.POIOwner, Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Get a POI activation submission" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({ type: SubmissionResponseDto })
    @ApiResponse({ status: 404, description: "Submission not found" })
    public async getSubmissionById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.poiSubmissionService.getSubmissionById(id, session.user.id);
    }

    @Post(":id/approve")
    @Roles([Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Approve a POI activation submission" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiResponse({ status: 204, description: "Submission approved" })
    @HttpCode(HttpStatus.NO_CONTENT)
    public async approveSubmission(
        @Param("id", ParseUUIDPipe) id: string,
        @Body() body: AdminNoteDto,
    ) {
        return this.poiSubmissionService.changeSubmissionStatus(
            id,
            SubmissionStatus.Approved,
            body.adminNote,
        );
    }

    @Post(":id/reject")
    @Roles([Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Reject a POI activation submission" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiResponse({ status: 204, description: "Submission rejected" })
    @HttpCode(HttpStatus.NO_CONTENT)
    public async rejectSubmission(
        @Param("id", ParseUUIDPipe) id: string,
        @Body() body: AdminNoteDto,
    ) {
        return this.poiSubmissionService.changeSubmissionStatus(
            id,
            SubmissionStatus.Rejected,
            body.adminNote,
        );
    }
}
