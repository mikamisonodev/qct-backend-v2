import "dotenv/config";

import { defineConfig } from "drizzle-kit";

export default defineConfig({
    strict: true,
    out: "./drizzle",
    dialect: "postgresql",
    schema: "./src/db/schemas/index.ts",
    dbCredentials: {
        database: process.env.POSTGRES_DB,
        host: process.env.POSTGRES_HOST,
        password: process.env.POSTGRES_PASSWORD,
        user: process.env.POSTGRES_USER,
        port: 5432,
        ssl: false,
    },
});
