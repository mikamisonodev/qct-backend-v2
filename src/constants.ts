export const DatabaseProviderKey = Symbol("DatabaseProvider");
export const DrizzleProviderKey = Symbol("DrizzleProvider");
export const AuthProviderKey = Symbol("AuthProvider");
export const CacheProviderKey = Symbol("CacheProvider");

export enum Role {
    Admin = "admin",
    POIOwner = "poiOwner",
    User = "user",
}

export enum Status {
    Processing = "processing",
    Completed = "completed",
    Waiting = "waiting",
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
}

export enum AnalyticsPeriod {
    Day = "day",
    Month = "month",
    Year = "year",
}
