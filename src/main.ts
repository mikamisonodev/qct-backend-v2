import "dotenv/config";

import { Logger } from "@nestjs/common";

import bootstrap from "./bootstrap.js";

void (async (): Promise<void> => {
    try {
        const url = await bootstrap();
        Logger.log(url, "Bootstrap");
    } catch (error) {
        Logger.error(error, "Bootstrap");
    }
})();
