import { geometry, index, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { user } from "@/db/schemas/auth/index.js";
import { Action, SubmissionStatus } from "@/db/schemas/enum.js";

import { poi } from "./poi.js";
import { poiMenu } from "./poiMenu.js";

export const poiSubmission = pgTable(
    "poi_submission",
    {
        id: uuid("id").primaryKey().defaultRandom(),

        name: varchar("name", { length: 128 }).notNull(),
        description: varchar("description", { length: 2048 }).notNull(),
        images: varchar("images", { length: 128 }).array().notNull().default([]),
        location: geometry("location", { type: "point", mode: "xy", srid: 4326 }).notNull(),
        action: Action("action").notNull(),

        // Can be null if the submission is for a new POI
        poiId: uuid("poi_id").references(() => poi.id),
        ownerId: varchar("owner_id", { length: 64 })
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        menuId: uuid("menu_id").references(() => poiMenu.id, { onDelete: "set null" }),
        status: SubmissionStatus("status").default("pending").notNull(),
        adminNote: varchar("admin_note", { length: 2048 }),
        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    table => [index("poi_submission_owner_id_idx").on(table.ownerId)],
);
