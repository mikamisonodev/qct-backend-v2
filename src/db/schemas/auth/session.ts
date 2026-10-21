import { index, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

import { user } from "./user.js";

export const session = pgTable(
    "session",
    {
        id: varchar("id", { length: 64 }).primaryKey(),
        expiresAt: timestamp("expires_at").notNull(),
        token: varchar("token", { length: 1024 }).notNull().unique(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .$onUpdate(() => new Date())
            .notNull(),
        impersonatedBy: varchar("impersonated_by", { length: 64 }).references(() => user.id, {
            onDelete: "set null",
        }),
        ipAddress: varchar("ip_address", { length: 45 }),
        userAgent: text("user_agent"),
        userId: varchar("user_id", { length: 64 })
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
    },
    table => [index("session_userId_idx").on(table.userId)],
);
