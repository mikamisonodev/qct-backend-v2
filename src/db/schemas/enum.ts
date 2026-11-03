import { pgEnum } from "drizzle-orm/pg-core";

import { Language, Status, SubmissionStatus } from "@/constants.js";

export const StatusEnum = pgEnum("status", [
    Status.Waiting,
    Status.Completed,
    Status.Processing,
    Status.Failed,
]);

export const LanguageEnum = pgEnum("language", [
    Language.Vietnamese,
    Language.English,
    Language.Japanese,
    Language.Korean,
    Language.Chinese,
]);

export const SubmissionStatusEnum = pgEnum("submission_status", [
    SubmissionStatus.Pending,
    SubmissionStatus.Approved,
    SubmissionStatus.Rejected,
]);
