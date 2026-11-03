import { index, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

import { SubmissionStatus } from "@/constants.js";
import { user } from "@/db/schemas/auth/index.js";
import { SubmissionStatusEnum } from "@/db/schemas/enum.js";

export const ownerRegistration = pgTable(
    "owner_registration",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: varchar("user_id", { length: 64 })
            .notNull()
            .references(() => user.id),
        businessName: varchar("business_name", { length: 128 }).notNull(),
        businessAddress: varchar("business_address", { length: 512 }).notNull(),
        businessPhone: varchar("business_phone", { length: 32 }).notNull(),
        status: SubmissionStatusEnum("status").default(SubmissionStatus.Pending).notNull(),
        adminNote: varchar("admin_note", { length: 2048 }),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .notNull()
            .$defaultFn(() => new Date()),
    },
    table => [index("owner_registration_user_id_idx").on(table.userId)],
);
