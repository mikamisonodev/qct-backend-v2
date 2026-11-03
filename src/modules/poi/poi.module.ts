import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";

import { PoiController } from "./poi.controller.js";
import { PoiProcessor } from "./poi.processor.js";
import { PoiService } from "./poi.service.js";

@Module({
    imports: [BullModule.registerQueue({ name: "poi-translation" })],
    controllers: [PoiController],
    providers: [PoiService, PoiProcessor],
    exports: [PoiService],
})
export class PoiModule {}
