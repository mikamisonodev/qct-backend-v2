import {
    foreignKey,
    index,
    integer,
    pgTable,
    primaryKey,
    timestamp,
    uuid,
} from "drizzle-orm/pg-core";

import { LanguageEnum } from "@/db/schemas/enum.js";

import { poi } from "./poi.js";
import { poiLocalization } from "./poiLocalization.js";

export const poiLocalizationListen = pgTable(
    "poi_localization_listen",
    {
        poiId: uuid("poi_id")
            .references(() => poi.id, { onDelete: "cascade" })
            .notNull(),
        language: LanguageEnum("language").notNull(),
        recordedAt: timestamp("recorded_at").notNull(),
        count: integer("count").notNull().default(0),
    },
    table => [
        primaryKey({ columns: [table.poiId, table.language, table.recordedAt] }),
        foreignKey({
            columns: [table.poiId, table.language],
            foreignColumns: [poiLocalization.poiId, poiLocalization.language],
        }).onDelete("cascade"),
        index("poi_localization_listen_recorded_at_idx").on(table.recordedAt),
    ],
);
