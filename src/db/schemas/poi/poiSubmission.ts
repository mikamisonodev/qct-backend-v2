import { index, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { SubmissionStatus } from "@/constants.js";
import { user } from "@/db/schemas/auth/index.js";
import { SubmissionStatusEnum } from "@/db/schemas/enum.js";

import { poi } from "./poi.js";

export const poiSubmission = pgTable(
    "poi_submission",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        poiId: uuid("poi_id")
            .notNull()
            .references(() => poi.id, { onDelete: "cascade" }),
        ownerId: varchar("owner_id", { length: 64 })
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        status: SubmissionStatusEnum("status").default(SubmissionStatus.Pending).notNull(),
        adminNote: varchar("admin_note", { length: 2048 }),
        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    table => [index("poi_submission_owner_id_idx").on(table.ownerId)],
);
