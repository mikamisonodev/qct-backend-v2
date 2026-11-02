import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { apiReference } from "@scalar/nestjs-api-reference";
import compression from "compression";
import helmet from "helmet";

const middleware = (app: NestExpressApplication) => {
    app.use(compression());

    const config = new DocumentBuilder()
        .setTitle("Hệ thống du lịch ẩm thực Quận 4")
        .setDescription("API Reference cho hệ thống du lịch ẩm thực Quận 4")
        .setVersion("1.0")
        .build();

    app.use(
        "/_swagger",
        apiReference({
            content: SwaggerModule.createDocument(app, config, { deepScanRoutes: true }),
            theme: "elysiajs",
            darkMode: true,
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
