import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";

import { PoiModule } from "@/modules/poi/poi.module.js";

import { AudioController } from "./audio.controller.js";
import * as processors from "./audio.processor.js";
import { AudioService } from "./audio.service.js";

@Module({
    imports: [PoiModule, BullModule.registerQueue({ name: "audio-processing" })],
    providers: [AudioService, ...Object.values(processors)],
    controllers: [AudioController],
    exports: [AudioService],
})
export class AudioModule {}
