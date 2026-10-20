import { index, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const verification = pgTable(
    "verification",
    {
        id: varchar("id", { length: 64 }).primaryKey(),
        identifier: varchar("identifier", { length: 256 }).notNull(),
        value: text("value").notNull(),
        expiresAt: timestamp("expires_at").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    table => [index("verification_identifier_idx").on(table.identifier)],
);
