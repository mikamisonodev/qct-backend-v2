import { Module } from "@nestjs/common";

import { OwnerModule } from "@/modules/owner/owner.module.js";

import { PoiSubmissionController } from "./poiSubmission.controller.js";
import { PoiSubmissionService } from "./poiSubmission.service.js";

@Module({
    imports: [OwnerModule],
    controllers: [PoiSubmissionController],
    providers: [PoiSubmissionService],
})
export class PoiSubmissionModule {}
