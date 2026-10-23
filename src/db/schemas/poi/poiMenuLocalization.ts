import { pgTable, primaryKey, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { Language } from "@/db/schemas/enum.js";

import { poiMenu } from "./poiMenu.js";

export const poiMenuLocalization = pgTable(
    "poi_menu_localization",
    {
        menuId: uuid("menu_id")
            .notNull()
            .references(() => poiMenu.id, { onDelete: "cascade" }),
        language: Language("language").notNull(),
        description: varchar("description", { length: 2048 }).notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .notNull()
            .$onUpdateFn(() => new Date()),
    },
    table => [primaryKey({ columns: [table.menuId, table.language] })],
);
