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
    ParseUUIDPipe,
    Post,
    Query,
} from "@nestjs/common";
import {
    ApiBadRequestResponse,
    ApiCookieAuth,
    ApiExtraModels,
    ApiForbiddenResponse,
    ApiNoContentResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiTags,
    ApiUnauthorizedResponse,
    getSchemaPath,
} from "@nestjs/swagger";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { AdminSubmissionResponseDto, SubmissionResponseDto } from "@/common/swagger.js";
import { Role, SubmissionStatus } from "@/constants.js";
import { AdminNoteDto } from "@/modules/owner/dto/admin-note.dto.js";

import { PoiSubmissionService } from "./poiSubmission.service.js";

@Controller("submissions")
@ApiTags("Submissions")
@ApiExtraModels(SubmissionResponseDto, AdminSubmissionResponseDto)
export class PoiSubmissionController {
    constructor(private readonly poiSubmissionService: PoiSubmissionService) {}

    @Get()
    @Roles([Role.POIOwner, Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "List POI activation submissions" })
    @ApiQuery({ name: "limit", required: false, type: Number, example: 10, minimum: 1 })
    @ApiQuery({ name: "offset", required: false, type: Number, example: 0, minimum: 0 })
    @ApiQuery({
        name: "status",
        enum: SubmissionStatus,
        required: false,
        example: SubmissionStatus.Pending,
    })
    @ApiOkResponse({
        description: "List of POI activation submissions",
        schema: {
            anyOf: [
                { type: "array", items: { $ref: getSchemaPath(AdminSubmissionResponseDto) } },
                { type: "array", items: { $ref: getSchemaPath(SubmissionResponseDto) } },
            ],
        },
    })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner or Admin role" })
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
        return this.poiSubmissionService.getAllSubmission(
            limit,
            offset,
            status,
            session.user.role !== Role.Admin ? session.user.id : undefined,
        );
    }

    @Get(":id")
    @Roles([Role.POIOwner, Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Get a POI activation submission" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiOkResponse({
        description: "POI activation submission details",
        schema: {
            anyOf: [
                { $ref: getSchemaPath(AdminSubmissionResponseDto) },
                { $ref: getSchemaPath(SubmissionResponseDto) },
            ],
        },
    })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires POIOwner or Admin role" })
    @ApiNotFoundResponse({ description: "Submission not found" })
    public async getSubmissionById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        const result = await this.poiSubmissionService.getSubmissionById(
            id,
            session.user.role !== Role.Admin ? session.user.id : undefined,
        );

        if (!result) {
            throw new NotFoundException("Submission not found");
        }

        return result;
    }

    @Post(":id/approve")
    @Roles([Role.Admin])
    @ApiCookieAuth("better-auth.session_token")
    @ApiOperation({ summary: "Approve a POI activation submission" })
    @ApiParam({ name: "id", format: "uuid" })
    @ApiNoContentResponse({ description: "Submission approved successfully" })
    @ApiBadRequestResponse({ description: "Invalid input data" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires Admin role" })
    @ApiNotFoundResponse({ description: "Submission not found" })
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
    @ApiNoContentResponse({ description: "Submission rejected successfully" })
    @ApiBadRequestResponse({ description: "Invalid input data" })
    @ApiUnauthorizedResponse({ description: "Unauthorized" })
    @ApiForbiddenResponse({ description: "Forbidden - requires Admin role" })
    @ApiNotFoundResponse({ description: "Submission not found" })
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
