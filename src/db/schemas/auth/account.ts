import { index, pgTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/pg-core";

import { user } from "./user.js";

export const account = pgTable(
    "account",
    {
        id: varchar("id", { length: 64 }).primaryKey(),
        issuer: varchar("issuer", { length: 256 }).notNull(),
        accountId: varchar("account_id", { length: 256 }).notNull(),
        providerId: varchar("provider_id", { length: 256 }).notNull(),
        userId: varchar("user_id", { length: 64 })
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        accessToken: text("access_token"),
        refreshToken: text("refresh_token"),
        idToken: text("id_token"),
        accessTokenExpiresAt: timestamp("access_token_expires_at"),
        refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
        scope: text("scope"),
        password: varchar("password", { length: 256 }),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .$onUpdate(() => new Date())
            .notNull(),
    },
    table => [
        uniqueIndex("account_issuer_accountId_uidx").on(table.issuer, table.accountId),
        index("account_userId_idx").on(table.userId),
    ],
);
