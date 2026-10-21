import type { NodePgDatabase } from "drizzle-orm/node-postgres";

import type { relations } from "@/db/relations.js";

declare global {
    namespace App {
        interface Database extends NodePgDatabase<typeof relations> {}
    }

    namespace NodeJS {
        interface ProcessEnv {
            readonly NODE_ENV: "development" | "production" | "test";
            readonly PORT: string;

            // Auth
            readonly BETTER_AUTH_SECRET: string;
            readonly BETTER_AUTH_URL: string;

            // App
            readonly CORS_ALLOWED_ORIGINS: string;

            // Database
            readonly POSTGRES_HOST: string;
            readonly POSTGRES_USER: string;
            readonly POSTGRES_PASSWORD: string;
            readonly POSTGRES_DB: string;

            // RustFS
            readonly RUSTFS_HOSST: string;
            readonly RUSTFS_ACCESS_KEY: string;
            readonly RUSTFS_SECRET_KEY: string;
            readonly RUSTFS_BUCKET_NAME: string;
        }
    }
}
