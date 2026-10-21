import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { Logger, LoggerErrorInterceptor } from "nestjs-pino";

import middleware from "./app.middleware.js";
import { AppModule } from "./app.module.js";

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule, {
        bodyParser: false,
        bufferLogs: true,
    });

    app.useGlobalInterceptors(new LoggerErrorInterceptor());
    app.useLogger(app.get(Logger));

    // Express Middleware
    middleware(app);

    app.enableShutdownHooks();

    await app.listen(process.env.PORT);

    return await app.getUrl();
}

export default bootstrap;
