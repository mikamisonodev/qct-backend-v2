import { pgEnum } from "drizzle-orm/pg-core";

export const StatusEnum = pgEnum("status", ["processing", "completed", "failed"]);
export const LanguageEnum = pgEnum("language", ["vi", "en", "ja", "ko", "zh-CN"]);
export const SubmissionActionEnum = pgEnum("submission_action", ["activation", "update", "delete"]);
export const SubmissionStatusEnum = pgEnum("submission_status", [
    "pending",
    "approved",
    "rejected",
]);
