import { UserSession } from "@thallesp/nestjs-better-auth";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";

import type { AuthProviderType } from "@/common/index.ts";
import type { relations } from "@/db/relations.js";

declare global {
    namespace App {
        interface Database extends NodePgDatabase<typeof relations> {}
        interface AuthProviderValue extends AuthProviderType {}
    }

    namespace Express {
        interface Request {
            session: UserSession<App.AuthProviderValue>;
        }
    }

    namespace NodeJS {
        interface ProcessEnv {
            readonly NODE_ENV: "development" | "production" | "test";
            readonly PORT: string;

            // Auth
            readonly BETTER_AUTH_SECRET: string;
            readonly BETTER_AUTH_URL: string;

            // Admin
            readonly ADMIN_EMAIL: string;
            readonly ADMIN_PASSWORD: string;
            readonly ADMIN_NAME: string;

            // Email
            readonly RESEND_API_KEY: string;
            readonly RESEND_EMAIL_FROM: string;

            // App
            readonly CORS_ALLOWED_ORIGINS: string;

            // Database
            readonly POSTGRES_HOST: string;
            readonly POSTGRES_USER: string;
            readonly POSTGRES_PASSWORD: string;
            readonly POSTGRES_DB: string;

            // Redis
            readonly REDIS_HOST: string;

            // RustFS
            readonly RUSTFS_HOSST: string;
            readonly RUSTFS_ACCESS_KEY: string;
            readonly RUSTFS_SECRET_KEY: string;
            readonly RUSTFS_BUCKET_NAME: string;
        }
    }
}
