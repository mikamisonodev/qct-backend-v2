import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { apiReference } from "@scalar/nestjs-api-reference";
import compression from "compression";
import helmet from "helmet";

const middleware = (app: NestExpressApplication) => {
    app.use(compression());

    app.enableCors({
        origin: process.env.CORS_ALLOWED_ORIGINS,
        credentials: true,
    });

    const config = new DocumentBuilder()
        .setTitle("Hệ thống du lịch ẩm thực Quận 4")
        .setDescription("API Reference cho hệ thống du lịch ẩm thực Quận 4")
        .setVersion("1.0")
        .addBearerAuth()
        .addTag("Health", "Kiểm tra trạng thái server")
        .addTag("Admin", "Quản trị hệ thống - Duyệt POI & đăng ký chủ quán")
        .addTag("Menu", "Thực đơn công khai")
        .addTag("POI", "Địa điểm du lịch ẩm thực công khai")
        .addTag("Owner", "Quản lý tài khoản chủ quán")
        .addTag("Owner - Menu", "Chủ quán quản lý thực đơn")
        .addTag("Owner - POI", "Chủ quán quản lý địa điểm")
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
    }

    return app;
};

export default middleware;
