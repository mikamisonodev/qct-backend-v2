import type { Provider } from "@nestjs/common";
import { Redis } from "ioredis";

import { ConfigService } from "@/common/services/index.js";
import { CacheProviderKey } from "@/constants.js";

export const CacheProvider: Provider = {
    provide: CacheProviderKey,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
        return new Redis(configService.get("redis.url"), {
            maxRetriesPerRequest: null,
        });
    },
};
