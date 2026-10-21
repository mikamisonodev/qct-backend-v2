import { Logger, type Provider } from "@nestjs/common";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin as adminPlugin } from "better-auth/plugins";

import { ConfigService } from "@/common/services/index.js";
import { AuthProviderKey, DatabaseProviderKey } from "@/constants.js";
import * as schema from "@/db/schemas/index.js";
import { ac, admin, poiOwner, user } from "@/utils/permissions.js";

const useFactory = async (configService: ConfigService, db: App.Database) => {
    const auth = betterAuth({
        database: drizzleAdapter(db, { provider: "pg", schema }),
        trustedOrigins: configService.get("allowedOrigins"),
        plugins: [
            adminPlugin({
                roles: { admin, user, poiOwner },
                ac,
            }),
        ],
        basePath: "/auth",
        emailAndPassword: {
            enabled: true,
            autoSignIn: true,
        },
        user: {
            additionalFields: {
                isPoiOwnerVerified: {
                    type: "boolean",
                    defaultValue: false,
                    required: true,
                    input: false,
                },
            },
        },
    });

    try {
        await auth.api.createUser({
            body: {
                data: { emailVerified: true, isPoiOwnerVerified: true },
                name: process.env.ADMIN_NAME,
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD,
                role: "admin",
            },
        });

        Logger.log("Admin user seeded successfully");
    } catch {
        Logger.warn("Admin user already exists, skipping seeding");
    }

    return auth;
};

export const AuthProvider: Provider = {
    inject: [ConfigService, DatabaseProviderKey],
    provide: AuthProviderKey,
    useFactory,
};

export type AuthProviderType = Awaited<ReturnType<typeof useFactory>>;
