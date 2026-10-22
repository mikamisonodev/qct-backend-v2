import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import type { Redis } from "ioredis";

import { CacheProviderKey } from "@/constants.js";

import { AudioController } from "./audio.controller.js";
import { AudioService } from "./audio.service.js";
import * as processors from "./processors/index.js";

@Module({
    imports: [
        BullModule.forRootAsync({
            useFactory: (connection: Redis) => ({ connection }),
            inject: [CacheProviderKey],
        }),
        BullModule.registerQueue({ name: "audio-processing" }),
    ],
    providers: [AudioService, ...Object.values(processors)],
    controllers: [AudioController],
    exports: [AudioService],
})
export class AudioModule {}
