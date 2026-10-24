import {
    Body,
    Controller,
    DefaultValuePipe,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseIntPipe,
    Patch,
    Query,
} from "@nestjs/common";
import { Roles } from "@thallesp/nestjs-better-auth";

import { AdminService } from "./admin.service.js";
import { SubmissionDto } from "./dto/index.js";

@Roles(["admin"])
@Controller("admin")
export class AdminController {
    constructor(private readonly adminService: AdminService) {}

    @Get("/poi/submissions")
    public async getPoiSubmissions(
        @Query("orderBy", new DefaultValuePipe("desc")) orderBy: "asc" | "desc",
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.adminService.getPoiSubmissions(orderBy, limit, offset);
    }

    @Patch("/poi/submissions/:id/approve")
    @HttpCode(HttpStatus.NO_CONTENT)
    public async approvePoiSubmission(@Param("id") id: string, @Body() body: SubmissionDto) {
        await this.adminService.updatePoiSubmissionStatus(id, "approved", body.adminNote);
    }

    @Patch("/poi/submissions/:id/reject")
    @HttpCode(HttpStatus.NO_CONTENT)
    public async rejectPoiSubmission(@Param("id") id: string, @Body() body: SubmissionDto) {
        await this.adminService.updatePoiSubmissionStatus(id, "rejected", body.adminNote);
    }

    @Get("owner/registation")
    public async getOwnerRegistation(
        @Query("orderBy", new DefaultValuePipe("desc")) orderBy: "asc" | "desc",
        @Query("limit", ParseIntPipe, new DefaultValuePipe(10)) limit: number,
        @Query("offset", ParseIntPipe, new DefaultValuePipe(0)) offset: number,
    ) {
        return this.adminService.getOwnerRegistation(orderBy, limit, offset);
    }

    @Patch("owner/registation/:id/approve")
    @HttpCode(HttpStatus.NO_CONTENT)
    public async approveOwnerRegistation(@Param("id") id: string, @Body() body: SubmissionDto) {
        await this.adminService.updateOwnerRegistrationStatus(id, "approved", body.adminNote);
    }

    @Patch("owner/registation/:id/reject")
    @HttpCode(HttpStatus.NO_CONTENT)
    public async rejectOwnerRegistation(@Param("id") id: string, @Body() body: SubmissionDto) {
        await this.adminService.updateOwnerRegistrationStatus(id, "rejected", body.adminNote);
    }
}
