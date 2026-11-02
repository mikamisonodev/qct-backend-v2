import { BullModule } from "@nestjs/bullmq";
import { forwardRef, Module } from "@nestjs/common";

import { AudioModule } from "@/modules/_old/audio/audio.module.js";

import { PoiController } from "./poi.controller.js";
import { PoiService } from "./poi.service.js";
import { PoiImageProcessor } from "./poi-image.processor.js";

@Module({
    imports: [
        BullModule.registerQueue({ name: "poi-image-upload" }),
        forwardRef(() => AudioModule),
    ],
    controllers: [PoiController],
    providers: [PoiService, PoiImageProcessor],
    exports: [PoiService],
})
export class PoiModule {}
