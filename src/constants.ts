export const DatabaseProviderKey = Symbol("DatabaseProvider");
export const AuthProviderKey = Symbol("AuthProvider");
export const CacheProviderKey = Symbol("CacheProvider");

export enum Status {
    Processing = "processing",
    Completed = "completed",
    Failed = "failed",
}

export enum Language {
    Vietnamese = "vi",
    English = "en",
    Japanese = "ja",
    Korean = "ko",
    Chinese = "zh-CN",
}

export enum SubmissionStatus {
    Pending = "pending",
    Approved = "approved",
    Rejected = "rejected",
}

export enum SubmissionAction {
    Activation = "activation",
    Update = "update",
    Delete = "delete",
}
