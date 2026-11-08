import { UserSession } from "@thallesp/nestjs-better-auth";

import type { AuthProviderType, DatabaseProviderType } from "@/common/index.ts";

declare global {
    namespace App {
        interface Database extends DatabaseProviderType {}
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
            readonly MIGRATION_ON_START: "true" | "false";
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
            readonly REDIS_PORT: string;

            // RustFS
            readonly RUSTFS_HOSST: string;
            readonly RUSTFS_ACCESS_KEY: string;
            readonly RUSTFS_SECRET_KEY: string;
            readonly RUSTFS_BUCKET_NAME: string;
        }
    }
}
