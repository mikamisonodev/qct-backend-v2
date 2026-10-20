import { boolean, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
    id: varchar("id", { length: 64 }).primaryKey(),
    name: varchar("name", { length: 128 }).notNull(),
    email: varchar("email", { length: 64 }).notNull().unique(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: varchar("image", { length: 256 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
});
