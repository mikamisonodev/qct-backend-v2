import type { Provider } from "@nestjs/common";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";

import { ConfigService } from "@/common/services/index.js";
import { AuthProviderKey, DatabaseProviderKey } from "@/constants.js";
import * as schema from "@/db/schemas/index.js";

const useFactory = (configService: ConfigService, db: App.Database) => {
    return betterAuth({
        database: drizzleAdapter(db, { provider: "pg", schema }),
        trustedOrigins: configService.get("allowedOrigins"),
        plugins: [admin()],
        emailAndPassword: {
            enabled: true,
            autoSignIn: true,
        },
    });
};

export const AuthProvider: Provider = {
    inject: [ConfigService, DatabaseProviderKey],
    provide: AuthProviderKey,
    useFactory,
};

export type AuthProviderType = ReturnType<typeof useFactory>;
