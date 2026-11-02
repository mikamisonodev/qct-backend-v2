import { redisStorage } from "@better-auth/redis-storage";
import type { Provider } from "@nestjs/common";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin as adminPlugin, multiSession } from "better-auth/plugins";
import type { Redis } from "ioredis";

import { ConfigService, EmailService } from "@/common/services/index.js";
import { AuthProviderKey, CacheProviderKey, DatabaseProviderKey } from "@/constants.js";
import * as schema from "@/db/schemas/index.js";
import { ac, admin, poiOwner, userRole } from "@/utils/permissions.js";

export const AuthProvider = {
    inject: [ConfigService, DatabaseProviderKey, CacheProviderKey],
    provide: AuthProviderKey,
    useFactory: (
        configService: ConfigService,
        emailService: EmailService,
        db: App.Database,
        cache: Redis,
    ) => {
        return betterAuth({
            plugins: [
                adminPlugin({ ac, roles: { admin, user: userRole, poiOwner } }),
                multiSession({ maximumSessions: 5 }),
            ],
            database: drizzleAdapter(db, { provider: "pg", schema }),
            secondaryStorage: redisStorage({ client: cache }),
            trustedOrigins: configService.get("allowedOrigins"),
            basePath: "/auth",
            emailAndPassword: {
                enabled: true,
                autoSignIn: true,
                sendResetPassword: async ({ user, url }) => {
                    void emailService.sendResetPasswordEmail(user.email, url);
                },
            },
        });
    },
} satisfies Provider;

export type AuthProviderType = ReturnType<typeof AuthProvider.useFactory>;
