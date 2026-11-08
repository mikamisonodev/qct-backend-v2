import { redisStorage } from "@better-auth/redis-storage";
import { Logger, type Provider } from "@nestjs/common";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin as adminPlugin, multiSession } from "better-auth/plugins";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Redis } from "ioredis";

import { ConfigService, EmailService } from "@/common/services/index.js";
import { AuthProviderKey, CacheProviderKey, DrizzleProviderKey } from "@/constants.js";
import type { relations } from "@/db/relations.js";
import * as schema from "@/db/schemas/index.js";
import { ac, admin, poiOwner, userRole } from "@/utils/permissions.js";

export const AuthProvider = {
    inject: [DrizzleProviderKey, ConfigService, EmailService, CacheProviderKey],
    provide: AuthProviderKey,
    useFactory: async (
        db: NodePgDatabase<typeof relations>,
        configService: ConfigService,
        emailService: EmailService,
        cache: Redis,
    ) => {
        const auth = betterAuth({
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
                revokeSessionsOnPasswordReset: true,
                sendResetPassword: async ({ user, url }) => {
                    void emailService.sendResetPasswordEmail(user.email, url);
                },
            },
            advanced: {
                crossSubDomainCookies: {
                    enabled: configService.get("isProduction"),
                    domain: ".misonomika.dev",
                },
            },
        });

        try {
            Logger.log("Creating admin user...", "AuthProvider");

            await auth.api.createUser({
                body: {
                    email: configService.get("admin.email"),
                    name: configService.get("admin.name"),
                    password: configService.get("admin.password"),
                    data: { emailVerified: true },
                    role: "admin",
                },
            });

            Logger.log("Admin user created successfully.", "AuthProvider");
        } catch {
            Logger.log("Admin user already exists.", "AuthProvider");
        }

        return auth;
    },
} satisfies Provider;

export type AuthProviderType = Awaited<ReturnType<typeof AuthProvider.useFactory>>;
