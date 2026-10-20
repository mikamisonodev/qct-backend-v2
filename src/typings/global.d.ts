declare global {
    namespace NodeJS {
        interface ProcessEnv {
            readonly NODE_ENV: "development" | "production" | "test";
            readonly PORT: string;

            // App
            readonly CORS_ALLOWED_ORIGINS: string;

            // Database
            readonly DATABASE_URL: string;
            readonly POSTGRES_USER: string;
            readonly POSTGRES_PASSWORD: string;
            readonly POSTGRES_DB: string;

            // RustFS
            readonly RUSTFS_URL: string;
            readonly RUSTFS_ACCESS_KEY: string;
            readonly RUSTFS_SECRET_KEY: string;
            readonly RUSTFS_BUCKET_NAME: string;
        }
    }

    namespace Express {}
}
