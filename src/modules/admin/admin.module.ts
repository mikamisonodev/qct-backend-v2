import { Module } from "@nestjs/common";

import { OwnerModule } from "@/modules/owner/owner.module.js";
import { PoiModule } from "@/modules/poi/poi.module.js";

import { AdminController } from "./admin.controller.js";
import { AdminService } from "./admin.service.js";

@Module({
    imports: [PoiModule, OwnerModule],
    controllers: [AdminController],
    providers: [AdminService],
})
export class AdminModule {}
