import { geometry, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { user } from "@/db/schemas/auth/user.js";
import { SubmissionStatus } from "@/db/schemas/enum.js";

import { poi } from "./poi.js";
import { poiMenu } from "./poiMenu.js";

export const poiSubmission = pgTable("poi_submission", {
    id: uuid("id").primaryKey().defaultRandom(),

    name: varchar("name", { length: 128 }).notNull(),
    description: varchar("description", { length: 2048 }).notNull(),
    images: varchar("images", { length: 128 }).array().notNull().default([]),
    locations: geometry("locations", { type: "point", mode: "xy", srid: 4326 }).notNull(),
    address: varchar("address", { length: 256 }).notNull(),

    // Can be null if the submission is for a new POI
    poiId: uuid("poi_id").references(() => poi.id),
    ownerId: varchar("owner_id", { length: 64 })
        .notNull()
        .references(() => user.id),
    menuId: varchar("menu_id", { length: 128 })
        .notNull()
        .references(() => poiMenu.id),
    status: SubmissionStatus("status").default("pending").notNull(),
    adminNote: varchar("admin_note", { length: 2048 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});
