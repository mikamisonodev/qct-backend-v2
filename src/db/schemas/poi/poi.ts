import {
    boolean,
    geometry,
    index,
    integer,
    pgTable,
    smallint,
    timestamp,
    uuid,
    varchar,
} from "drizzle-orm/pg-core";

import { user } from "@/db/schemas/auth/index.js";
import { StatusEnum } from "@/db/schemas/enum.js";

import { poiMenu } from "./poiMenu.js";

export const poi = pgTable(
    "poi",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        ownerId: varchar("owner_id", { length: 64 })
            .references(() => user.id, { onDelete: "cascade" })
            .notNull(),
        name: varchar("name", { length: 128 }).notNull(),
        description: varchar("description", { length: 512 }).notNull(),
        menuId: uuid("menu_id").references(() => poiMenu.id, { onDelete: "set null" }),
        location: geometry("location", { type: "point", mode: "xy", srid: 4326 }).notNull(),
        images: varchar("images", { length: 128 }).array().notNull().default([]),
        listenCount: integer("listen_count").notNull().default(0),
        visitCount: integer("visit_count").notNull().default(0),
        geofenceRadius: smallint("geofence_radius").notNull().default(30),
        audioStatus: StatusEnum("audio_status").default("processing").notNull(),
        activationRequest: boolean("activation_request").default(false).notNull(),
        audioPriority: smallint("audio_priority").default(0).notNull(),
        isActive: boolean("is_active").default(false).notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .notNull()
            .$onUpdateFn(() => new Date()),
    },
    table => [
        index("poi_location_idx").using("gist", table.location),
        index("poi_owner_id_idx").on(table.ownerId),
    ],
);
