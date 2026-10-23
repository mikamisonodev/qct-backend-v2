import { pgTable, primaryKey, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { Language } from "@/db/schemas/enum.js";

import { poi } from "./poi.js";

export const poiLocalization = pgTable(
    "poi_localization",
    {
        poiId: uuid("poi_id")
            .references(() => poi.id, { onDelete: "cascade" })
            .notNull(),
        language: Language("language").notNull(),
        description: varchar("description", { length: 2048 }).notNull(),
        audioPath: varchar("audio_url", { length: 128 }).notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .notNull()
            .$onUpdateFn(() => new Date()),
    },
    table => [primaryKey({ columns: [table.poiId, table.language] })],
);
