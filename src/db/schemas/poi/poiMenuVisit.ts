import { index, integer, pgTable, primaryKey, timestamp, uuid } from "drizzle-orm/pg-core";

import { poiMenu } from "./poiMenu.js";

export const poiMenuVisit = pgTable(
    "poi_menu_visit",
    {
        menuId: uuid("menu_id")
            .references(() => poiMenu.id, { onDelete: "cascade" })
            .notNull(),
        recordedAt: timestamp("recorded_at").notNull(),
        count: integer("count").notNull().default(0),
    },
    table => [
        primaryKey({ columns: [table.menuId, table.recordedAt] }),
        index("poi_menu_visit_recorded_at_idx").on(table.recordedAt),
    ],
);
