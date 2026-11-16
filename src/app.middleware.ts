import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { apiReference } from "@scalar/nestjs-api-reference";
import compression from "compression";
import helmet from "helmet";

import {
    AdminRegistrationResponseDto,
    AdminSubmissionResponseDto,
    AvatarResponseDto,
    CountResponseDto,
    HealthResponseDto,
    IdResponseDto,
    MenuDetailResponseDto,
    MenuLocalizationResponseDto,
    MenuResponseDto,
    MenuSummaryResponseDto,
    MenuTranslationEventResponseDto,
    NotificationResponseDto,
    OwnerSummaryResponseDto,
    PoiBriefResponseDto,
    PoiDetailResponseDto,
    PoiLocalizationResponseDto,
    PoiLocationDto,
    PoiResponseDto,
    PoiSummaryResponseDto,
    PoiTranslationEventResponseDto,
    RegistrationResponseDto,
    RoomEventResponseDto,
    SubmissionResponseDto,
} from "@/common/swagger.js";
import { CreateMenuDto } from "@/modules/menu/dto/create-menu.dto.js";
import { UpdateMenuDto } from "@/modules/menu/dto/update-menu.dto.js";
import { AdminNoteDto } from "@/modules/owner/dto/admin-note.dto.js";
import { RegistrationDto } from "@/modules/owner/dto/registration.dto.js";
import { CreatePoiDto } from "@/modules/poi/dto/create-poi.dto.js";
import { UpdatePoiDto } from "@/modules/poi/dto/update-poi.dto.js";

const middleware = (app: NestExpressApplication) => {
    app.use(compression());

    const config = new DocumentBuilder()
        .setTitle("Hệ thống du lịch ẩm thực Quận 4")
        .setDescription("API Reference cho hệ thống du lịch ẩm thực Quận 4")
        .setVersion("1.0")
        .addCookieAuth("better-auth.session_token", {
            type: "apiKey",
            in: "cookie",
            name: "better-auth.session_token",
            description: "Session cookie issued by Better Auth.",
        })
        .addTag("System")
        .addTag("User")
        .addTag("POI")
        .addTag("Menu")
        .addTag("Owner")
        .addTag("Submissions")
        .build();

    app.use(
        "/_swagger",
        apiReference({
            theme: "elysiajs",
            darkMode: true,
            content: SwaggerModule.createDocument(app, config, {
                deepScanRoutes: true,
                extraModels: [
                    HealthResponseDto,
                    PoiResponseDto,
                    PoiDetailResponseDto,
                    PoiSummaryResponseDto,
                    PoiBriefResponseDto,
                    PoiLocationDto,
                    PoiLocalizationResponseDto,
                    CreatePoiDto,
                    UpdatePoiDto,
                    IdResponseDto,
                    PoiTranslationEventResponseDto,
                    MenuResponseDto,
                    MenuDetailResponseDto,
                    MenuSummaryResponseDto,
                    MenuLocalizationResponseDto,
                    CreateMenuDto,
                    UpdateMenuDto,
                    MenuTranslationEventResponseDto,
                    RoomEventResponseDto,
                    RegistrationResponseDto,
                    AdminRegistrationResponseDto,
                    OwnerSummaryResponseDto,
                    RegistrationDto,
                    AdminNoteDto,
                    NotificationResponseDto,
                    SubmissionResponseDto,
                    AdminSubmissionResponseDto,
                    CountResponseDto,
                    AvatarResponseDto,
                ],
            }),
        }),
    );

    if (process.env.NODE_ENV === "production") {
        app.enable("trust proxy");

        app.use(
            helmet({
                permittedCrossDomainPolicies: { permittedPolicies: "none" },
                referrerPolicy: { policy: "strict-origin-when-cross-origin" },
                crossOriginResourcePolicy: { policy: "same-site" },
                dnsPrefetchControl: { allow: true },
                crossOriginEmbedderPolicy: true,
                frameguard: { action: "deny" },
                contentSecurityPolicy: true,
                originAgentCluster: true,
                hidePoweredBy: true,
                ieNoOpen: true,
                noSniff: true,
            }),
        );

        app.enableCors({
            origin: process.env.CORS_ALLOWED_ORIGINS.split(",").map(origin => origin.trim()),
            credentials: true,
        });
    } else {
        app.enableCors({
            credentials: true,
            origin: true,
        });
    }

    return app;
};

export default middleware;
