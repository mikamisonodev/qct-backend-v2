import { index, integer, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { Status } from "@/constants.js";
import { user } from "@/db/schemas/auth/index.js";
import { StatusEnum } from "@/db/schemas/enum.js";

export const poiMenu = pgTable(
    "poi_menu",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        name: varchar("name", { length: 128 }).notNull(),
        image: varchar("image", { length: 128 }).notNull(),
        address: varchar("address", { length: 256 }).notNull(),
        description: varchar("description", { length: 512 }).notNull(),
        translateStatus: StatusEnum("translate_status").notNull().default(Status.Waiting),
        visitCount: integer("visit_count").notNull().default(0),
        ownerId: varchar("owner_id", { length: 64 })
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .notNull()
            .$onUpdateFn(() => new Date()),
    },
    table => [index("poi_menu_owner_id_idx").on(table.ownerId)],
);
