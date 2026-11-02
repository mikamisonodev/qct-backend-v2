import { BullModule } from "@nestjs/bullmq";
import { forwardRef, Module } from "@nestjs/common";

import { PoiModule } from "@/modules/_old/poi/poi.module.js";

import { AudioController } from "./audio.controller.js";
import * as processors from "./audio.processor.js";
import { AudioService } from "./audio.service.js";

@Module({
    imports: [BullModule.registerQueue({ name: "audio-processing" }), forwardRef(() => PoiModule)],
    providers: [AudioService, ...Object.values(processors)],
    controllers: [AudioController],
    exports: [AudioService],
})
export class AudioModule {}
