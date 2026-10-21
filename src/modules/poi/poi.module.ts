import { Module } from "@nestjs/common";

import { PoiController } from "./poi.controller.js";
import { PoiService } from "./poi.service.js";

@Module({
    controllers: [PoiController],
    providers: [PoiService],
})
export class PoiModule {}
