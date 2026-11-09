import { BullModule } from "@nestjs/bullmq";
import { Module, ValidationPipe } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_PIPE } from "@nestjs/core";
import { AuthModule } from "@thallesp/nestjs-better-auth";
import type { Redis } from "ioredis";
import { LoggerModule } from "nestjs-pino";

import { AppController } from "@/app.controller.js";
import { CommonModule, ExceptionsFilter } from "@/common/index.js";
import { configuration, loggerOptions } from "@/config/index.js";
import { AuthProviderKey, CacheProviderKey } from "@/constants.js";
import { AnalyticsModule } from "@/modules/analytics/analytics.module.js";
import { MenuModule } from "@/modules/menu/menu.module.js";
import { OwnerModule } from "@/modules/owner/owner.module.js";
import { PoiModule } from "@/modules/poi/poi.module.js";
import { PoiSubmissionModule } from "@/modules/poiSubmission/poiSubmission.module.js";
import { UserModule } from "@/modules/user/user.module.js";

@Module({
    imports: [
        LoggerModule.forRoot(loggerOptions),
        ConfigModule.forRoot({
            load: [configuration],
            isGlobal: true,
        }),
        CommonModule,
        BullModule.forRootAsync({
            useFactory: (connection: Redis) => ({ connection }),
            inject: [CacheProviderKey],
        }),
        AuthModule.forRootAsync({
            useFactory: (auth: App.AuthProviderValue) => ({ auth }),
            inject: [AuthProviderKey],
            isGlobal: true,
        }),
        UserModule,
        PoiModule,
        MenuModule,
        OwnerModule,
        PoiSubmissionModule,
        AnalyticsModule,
    ],
    controllers: [AppController],
    providers: [
        {
            provide: APP_FILTER,
            useClass: ExceptionsFilter,
        },
        {
            provide: APP_PIPE,
            useValue: new ValidationPipe({
                transform: true,
                whitelist: true,
                transformOptions: {
                    enableImplicitConversion: true,
                },
            }),
        },
    ],
})
export class AppModule {}
