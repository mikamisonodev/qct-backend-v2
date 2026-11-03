import type { Provider } from "@nestjs/common";
import { better } from "better-drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";

import { DatabaseProviderKey, DrizzleProviderKey } from "@/constants.js";
import type { relations } from "@/db/relations.js";

export const DatabaseProvider = {
    provide: DatabaseProviderKey,
    inject: [DrizzleProviderKey],
    useFactory: (db: NodePgDatabase<typeof relations>) => {
        return better(db);
    },
} satisfies Provider;

export type DatabaseProviderType = ReturnType<typeof DatabaseProvider.useFactory>;
