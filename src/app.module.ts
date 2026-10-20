import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { LoggerErrorInterceptor, LoggerModule } from "nestjs-pino";

import { CommonModule } from "@/common/index.js";
import { configuration, loggerOptions } from "@/config/index.js";

import { AppController } from "./app.controller.js";
import * as modules from "./modules/index.js";

@Module({
    imports: [
        LoggerModule.forRoot(loggerOptions),
        ConfigModule.forRoot({
            load: [configuration],
            isGlobal: true,
        }),
        CommonModule,
        ...Object.values(modules),
    ],
    controllers: [AppController],
    providers: [
        {
            provide: APP_INTERCEPTOR,
            useClass: LoggerErrorInterceptor,
        },
    ],
})
export class AppModule {}
