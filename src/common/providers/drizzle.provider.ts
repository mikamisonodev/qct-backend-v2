import { Logger, type Provider } from "@nestjs/common";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

import { ConfigService } from "@/common/services/index.js";
import { DrizzleProviderKey } from "@/constants.js";
import { relations } from "@/db/relations.js";

export const DrizzleProvider = {
    provide: DrizzleProviderKey,
    inject: [ConfigService],
    useFactory: async (configService: ConfigService) => {
        const client = new Pool({ connectionString: configService.get("database.url") });
        const db = drizzle({ client, relations });

        if (configService.get("database.migrationOnStart")) {
            Logger.log("Database migration started.", "DatabaseMigration");

            try {
                await migrate(db, { migrationsFolder: "./drizzle" });
                Logger.log("Database migration completed successfully.", "DatabaseMigration");
            } catch (error) {
                Logger.error(`Database migration failed`, error);
            }

            Logger.log("Database migration finished.", "DatabaseMigration");
        }

        return db;
    },
} satisfies Provider;
