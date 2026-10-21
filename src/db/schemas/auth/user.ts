import { boolean, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
    id: varchar("id", { length: 64 }).primaryKey(),
    name: varchar("name", { length: 128 }).notNull(),
    email: varchar("email", { length: 64 }).notNull().unique(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    isPoiOwnerVerified: boolean("is_poi_owner_verified").default(false).notNull(),
    role: varchar("role", { length: 32 }).default("user").notNull(),
    banned: boolean("banned").default(false).notNull(),
    banReason: varchar("ban_reason", { length: 256 }),
    banExpires: timestamp("ban_expires"),
    image: varchar("image", { length: 256 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
});
