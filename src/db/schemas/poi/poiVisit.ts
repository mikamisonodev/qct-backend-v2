import { index, integer, pgTable, primaryKey, timestamp, uuid } from "drizzle-orm/pg-core";

import { poi } from "./poi.js";

export const poiVisit = pgTable(
    "poi_visit",
    {
        poiId: uuid("poi_id")
            .references(() => poi.id, { onDelete: "cascade" })
            .notNull(),
        recordedAt: timestamp("recorded_at").notNull(),
        count: integer("count").notNull().default(0),
    },
    table => [
        primaryKey({ columns: [table.poiId, table.recordedAt] }),
        index("poi_visit_recorded_at_idx").on(table.recordedAt),
    ],
);
