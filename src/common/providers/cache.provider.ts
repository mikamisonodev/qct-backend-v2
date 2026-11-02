import type { Provider } from "@nestjs/common";
import { type Callback, Redis } from "ioredis";

import { ConfigService } from "@/common/services/index.js";
import { CacheProviderKey } from "@/constants.js";

export const CacheProvider: Provider = {
    provide: CacheProviderKey,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
        const redis = new Redis(configService.get("redis.url"), {
            maxRetriesPerRequest: null,
        });

        /* ------------------------------------------------------------------------------------- */
        // Override the select method to always use database 0
        // Something error in better-auth cause it select to undefined and cause error.
        // TODO: Remove this override when better-auth is fixed.
        const { select } = redis;

        redis.select = (index: number | string, callback?: Callback<"OK">) =>
            select.call(redis, index ?? 0, callback);
        /* ------------------------------------------------------------------------------------- */

        return redis;
    },
};
