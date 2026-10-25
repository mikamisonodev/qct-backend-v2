import { pgEnum } from "drizzle-orm/pg-core";

export const Status = pgEnum("status", ["processing", "completed", "failed"]);
export const Language = pgEnum("language", ["vi", "en", "ja", "ko", "zh-CN"]);
export const SubmissionStatus = pgEnum("submission_status", ["pending", "approved", "rejected"]);
export const SubmissionAction = pgEnum("submission_action", ["activation", "update", "delete"]);
export const Action = pgEnum("action", ["create", "update", "delete"]);
