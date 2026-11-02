import { integer, pgTable, primaryKey, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { LanguageEnum } from "@/db/schemas/enum.js";

import { poi } from "./poi.js";

export const poiLocalization = pgTable(
    "poi_localization",
    {
        poiId: uuid("poi_id")
            .references(() => poi.id, { onDelete: "cascade" })
            .notNull(),
        language: LanguageEnum("language").notNull(),
        listenCount: integer("listen_count").notNull().default(0),
        visitCount: integer("visit_count").notNull().default(0),
        description: varchar("description", { length: 2048 }).notNull(),
        audioPath: varchar("audio_url", { length: 128 }).notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .notNull()
            .$onUpdateFn(() => new Date()),
    },
    table => [primaryKey({ columns: [table.poiId, table.language] })],
);
