import { Logger, type Provider } from "@nestjs/common";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";

import { ConfigService } from "@/common/services/index.js";
import { AuthProviderKey, DatabaseProviderKey } from "@/constants.js";
import * as schema from "@/db/schemas/index.js";

const seedAdmin = async (auth: AuthProviderType) => {
    try {
        await auth.api.createUser({
            body: {
                name: process.env.ADMIN_NAME,
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD,
                role: "admin",
                data: { emailVerified: true },
            },
        });

        Logger.log("Admin user seeded successfully");
    } catch {
        Logger.warn("Admin user already exists, skipping seeding");
    }
};

const useFactory = async (configService: ConfigService, db: App.Database) => {
    const auth = betterAuth({
        database: drizzleAdapter(db, { provider: "pg", schema }),
        trustedOrigins: configService.get("allowedOrigins"),
        plugins: [admin()],
        basePath: "/auth",
        emailAndPassword: {
            enabled: true,
            autoSignIn: true,
        },
        user: {
            additionalFields: {
                isPoiOwnerVerified: {
                    type: "boolean",
                    fieldName: "is_poi_owner_verified",
                    defaultValue: false,
                    required: true,
                    input: false,
                },
            },
        },
    });

    await seedAdmin(auth);

    return auth;
};

export const AuthProvider: Provider = {
    inject: [ConfigService, DatabaseProviderKey],
    provide: AuthProviderKey,
    useFactory,
};

export type AuthProviderType = Awaited<ReturnType<typeof useFactory>>;
