import { Module, ValidationPipe } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from "@nestjs/core";
import { AuthModule } from "@thallesp/nestjs-better-auth";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { openAPI } from "better-auth/plugins";
import { LoggerErrorInterceptor, LoggerModule } from "nestjs-pino";

import { AppController } from "@/app.controller.js";
import { CommonModule, ConfigService, ExceptionsFilter } from "@/common/index.js";
import { configuration, loggerOptions } from "@/config/index.js";
import { DatabaseProviderKey } from "@/constants.js";
import * as schema from "@/db/schemas/index.js";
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
            isGlobal: true,
            inject: [ConfigService, DatabaseProviderKey],
            useFactory: (configService: ConfigService, db: App.Database) => ({
                auth: betterAuth({
                    database: drizzleAdapter(db, { provider: "pg", schema }),
                    trustedOrigins: configService.get("allowedOrigins"),
                    plugins: [openAPI({ nonce: "1234" })],
                    emailAndPassword: {
                        enabled: true,
                        autoSignIn: true,
                    },
                }),
            }),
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
