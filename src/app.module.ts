import { Module, ValidationPipe } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from "@nestjs/core";
import { AuthModule } from "@thallesp/nestjs-better-auth";
import { LoggerErrorInterceptor, LoggerModule } from "nestjs-pino";

import { AppController } from "@/app.controller.js";
import { CommonModule, ExceptionsFilter } from "@/common/index.js";
import { configuration, loggerOptions } from "@/config/index.js";
import { AuthProviderKey } from "@/constants.js";
import * as modules from "@/modules/index.js";

@Module({
    imports: [
        LoggerModule.forRoot(loggerOptions),
        ConfigModule.forRoot({
            load: [configuration],
            isGlobal: true,
        }),
        CommonModule,
        AuthModule.forRootAsync({
            useFactory: (auth: App.AuthProviderValue) => ({ auth }),
            inject: [AuthProviderKey],
            isGlobal: true,
        }),
        ...Object.values(modules),
    ],
    controllers: [AppController],
    providers: [
        {
            provide: APP_INTERCEPTOR,
            useClass: LoggerErrorInterceptor,
        },
        {
            provide: APP_FILTER,
            useClass: ExceptionsFilter,
        },
        {
            provide: APP_PIPE,
            useValue: new ValidationPipe({
                transform: true,
                whitelist: true,
            }),
        },
    ],
})
export class AppModule {}
