import { Module } from "@nestjs/common";

import { AudioModule } from "@/modules/audio/audio.module.js";
import { PoiModule } from "@/modules/poi/poi.module.js";

import { AdminController } from "./admin.controller.js";
import { AdminService } from "./admin.service.js";

@Module({
    imports: [PoiModule, AudioModule],
    controllers: [AdminController],
    providers: [AdminService],
})
export class AdminModule {}
