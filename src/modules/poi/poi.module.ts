import { Module } from "@nestjs/common";

import { PoiController } from "./poi.controller.js";
import { PoiService } from "./poi.service.js";

@Module({
    controllers: [PoiController],
    providers: [PoiService],
    exports: [PoiService],
})
export class PoiModule {}
