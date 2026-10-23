import { boolean, index, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { user } from "@/db/schemas/auth/index.js";
import { poiSubmission } from "@/db/schemas/poi/poiSubmission.js";

export const ownerNotification = pgTable(
    "owner_notification",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: varchar("user_id", { length: 64 })
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        submissionId: uuid("submission_id")
            .notNull()
            .references(() => poiSubmission.id, { onDelete: "cascade" }),
        message: varchar("message", { length: 2048 }).notNull(),
        adminNote: varchar("admin_note", { length: 2048 }),
        isRead: boolean("is_read").default(false).notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    table => [
        index("owner_notification_created_at_idx").on(table.createdAt),
        index("owner_notification_user_id_idx").on(table.userId),
    ],
);
