import { Logger, type Provider } from "@nestjs/common";
import { better } from "better-drizzle";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

import { ConfigService } from "@/common/services/index.js";
import { DatabaseProviderKey } from "@/constants.js";
import { relations } from "@/db/relations.js";

export const DatabaseProvider = {
    provide: DatabaseProviderKey,
    inject: [ConfigService],
    useFactory: async (configService: ConfigService) => {
        const client = new Pool({ connectionString: configService.get("database.url") });
        const db = drizzle({ client, relations });

        Logger.log("Database migration started.", "DatabaseMigration");

        try {
            await migrate(db, { migrationsFolder: "./drizzle" });
            Logger.log("Database migration completed successfully.", "DatabaseMigration");
        } catch (error) {
            Logger.error(`Database migration failed`, error);
        }

        Logger.log("Database migration finished.", "DatabaseMigration");

        return better(db);
    },
} satisfies Provider;

export type DatabaseProviderType = Awaited<ReturnType<typeof DatabaseProvider.useFactory>>;
