import { Module } from "@nestjs/common";

import { AudioModule } from "@/modules/audio/audio.module.js";

import { PoiController } from "./poi.controller.js";
import { PoiService } from "./poi.service.js";

@Module({
    imports: [AudioModule],
    controllers: [PoiController],
    providers: [PoiService],
    exports: [PoiService],
})
export class PoiModule {}
