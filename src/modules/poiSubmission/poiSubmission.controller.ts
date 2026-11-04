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
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { Role, SubmissionStatus } from "@/constants.js";
import { AdminNoteDto } from "@/modules/owner/dto/admin-note.dto.js";

import { PoiSubmissionService } from "./poiSubmission.service.js";

@Controller("submissions")
export class PoiSubmissionController {
    constructor(private readonly poiSubmissionService: PoiSubmissionService) {}

    @Get()
    @Roles([Role.POIOwner, Role.Admin])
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
    public async getSubmissionById(
        @Session() session: UserSession<App.AuthProviderValue>,
        @Param("id", ParseUUIDPipe) id: string,
    ) {
        return this.poiSubmissionService.getSubmissionById(id, session.user.id);
    }

    @Post(":id/approve")
    @Roles([Role.Admin])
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
