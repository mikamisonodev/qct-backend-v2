import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

import { AnalyticsPeriod, Language, Status, SubmissionStatus } from "@/constants.js";

export class HealthResponseDto {
    @ApiProperty({ example: "ok" })
    status: string;

    @ApiProperty({ example: 12345 })
    uptime: number;
}

export class MenuSummaryResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty({ example: "Banh Xeo Ba Hai" })
    name: string;

    @ApiProperty({ example: "123 Nguyen Tat Thanh, District 4" })
    address: string;

    @ApiProperty({ example: 0 })
    visitCount: number;
}

export class PoiLocationDto {
    @ApiProperty({ example: 106.7, description: "Longitude" })
    x: number;

    @ApiProperty({ example: 10.76, description: "Latitude" })
    y: number;
}

export class PoiSummaryResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty({ example: "Ben Nghe Wharf" })
    name: string;

    @ApiProperty({ example: 0 })
    visitCount: number;

    @ApiPropertyOptional({ example: 0 })
    listenCount?: number;
}

export class PoiBriefResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty({ example: "Ben Nghe Wharf" })
    name: string;
}

export class PoiLocalizationResponseDto {
    @ApiProperty({ enum: Language, example: Language.Vietnamese })
    language: string;

    @ApiProperty({ example: "A local cultural attraction." })
    description: string;

    @ApiPropertyOptional({ nullable: true, example: "poi/uuid/vi.mp3" })
    audioPath: string | null;

    @ApiProperty({ example: 0 })
    listenCount: number;

    @ApiProperty({ example: 0 })
    visitCount: number;
}

export class PoiResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiPropertyOptional({ example: "usr_123" })
    ownerId?: string;

    @ApiProperty({ example: "Ben Nghe Wharf" })
    name: string;

    @ApiPropertyOptional({ example: "A local cultural attraction." })
    description?: string;

    @ApiPropertyOptional({ format: "uuid", nullable: true })
    menuId?: string | null;

    @ApiPropertyOptional({ type: () => MenuSummaryResponseDto, nullable: true })
    menu?: MenuSummaryResponseDto | null;

    @ApiProperty({ type: [String], example: ["image-hash"] })
    images: string[];

    @ApiProperty({ example: 0 })
    visitCount: number;

    @ApiProperty({ type: PoiLocationDto })
    location: PoiLocationDto;

    @ApiProperty({ example: 30 })
    geofenceRadius: number;

    @ApiProperty({ example: 0 })
    audioPriority: number;

    @ApiPropertyOptional({ enum: Status, example: Status.Waiting })
    audioStatus?: string;

    @ApiPropertyOptional({ example: false })
    activationRequest?: boolean;

    @ApiPropertyOptional({ example: true })
    isActive?: boolean;

    @ApiPropertyOptional({ type: String, format: "date-time" })
    createdAt?: Date;

    @ApiPropertyOptional({ type: String, format: "date-time" })
    updatedAt?: Date;
}

export class PoiDetailResponseDto extends PoiResponseDto {
    @ApiProperty({ type: [PoiLocalizationResponseDto] })
    localizations: PoiLocalizationResponseDto[];
}

export class IdResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;
}

export class MenuLocalizationResponseDto {
    @ApiProperty({ enum: Language, example: Language.Vietnamese })
    language: string;

    @ApiProperty({ example: "A traditional Vietnamese restaurant." })
    description: string;
}

export class MenuResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiPropertyOptional({ example: "usr_123" })
    ownerId?: string;

    @ApiProperty({ example: "Banh Xeo Ba Hai" })
    name: string;

    @ApiProperty({ example: "123 Nguyen Tat Thanh, District 4" })
    address: string;

    @ApiPropertyOptional({ example: "A traditional Vietnamese restaurant." })
    description?: string;

    @ApiPropertyOptional({ nullable: true, example: "menu-image-hash" })
    image: string | null;

    @ApiProperty({ example: 0 })
    visitCount: number;

    @ApiPropertyOptional({ enum: Status, example: Status.Waiting })
    translateStatus?: string;

    @ApiPropertyOptional({ type: String, format: "date-time" })
    createdAt?: Date;

    @ApiPropertyOptional({ type: String, format: "date-time" })
    updatedAt?: Date;
}

export class MenuDetailResponseDto extends MenuResponseDto {
    @ApiProperty({ type: [MenuLocalizationResponseDto] })
    localizations: MenuLocalizationResponseDto[];

    @ApiProperty({ type: [PoiSummaryResponseDto] })
    pois: PoiSummaryResponseDto[];
}

export class RegistrationResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty({ enum: SubmissionStatus, example: SubmissionStatus.Pending })
    status: string;

    @ApiProperty({ example: "Ba Sau Restaurant" })
    businessName: string;

    @ApiProperty({ example: "123 Ton Dan, District 4" })
    businessAddress: string;

    @ApiProperty({ example: "+84901234567" })
    businessPhone: string;

    @ApiPropertyOptional({ nullable: true, example: "Approved after review." })
    adminNote: string | null;

    @ApiProperty({ type: String, format: "date-time" })
    createdAt: Date;
}

export class OwnerSummaryResponseDto {
    @ApiProperty({ example: "usr_123" })
    id: string;

    @ApiProperty({ example: "Nguyen Van A" })
    name: string;

    @ApiPropertyOptional({ nullable: true, example: "avatar-hash" })
    image: string | null;
}

export class AdminRegistrationResponseDto extends RegistrationResponseDto {
    @ApiProperty({ type: OwnerSummaryResponseDto })
    owner: OwnerSummaryResponseDto;
}

export class NotificationResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty({ example: "Your submission has been approved" })
    message: string;

    @ApiPropertyOptional({ nullable: true, example: "Approved after review." })
    adminNote: string | null;

    @ApiProperty({ format: "uuid" })
    submissionId: string;

    @ApiProperty({ example: false })
    isRead: boolean;

    @ApiProperty({ type: String, format: "date-time" })
    createdAt: Date;
}

export class SubmissionResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty({ enum: SubmissionStatus, example: SubmissionStatus.Pending })
    status: string;

    @ApiPropertyOptional({ nullable: true, example: "Approved after review." })
    adminNote: string | null;

    @ApiProperty({ type: PoiBriefResponseDto })
    poi: PoiBriefResponseDto;
}

export class AdminSubmissionResponseDto extends SubmissionResponseDto {
    @ApiProperty({ type: OwnerSummaryResponseDto })
    owner: OwnerSummaryResponseDto;
}

export class CountResponseDto {
    @ApiProperty({ example: 1 })
    count: number;
}

export class AvatarResponseDto {
    @ApiProperty({ example: "avatar-hash" })
    image: string;
}

class TranslationEventBaseResponseDto {
    @ApiProperty({ enum: ["active", "progress", "completed", "failed"], example: "progress" })
    type: string;

    @ApiPropertyOptional({ minimum: 0, maximum: 100, example: 50 })
    progress?: number;

    @ApiPropertyOptional({ example: "en" })
    doneTranslationLanguage?: string;
}

export class MenuTranslationEventResponseDto extends TranslationEventBaseResponseDto {
    @ApiProperty({ format: "uuid" })
    menuId: string;
}

export class PoiTranslationEventResponseDto extends TranslationEventBaseResponseDto {
    @ApiProperty({ format: "uuid" })
    poiId: string;
}

export class RoomEventResponseDto {
    @ApiProperty({ example: 1 })
    joinedCount: number;
}

export class AnalyticsBucketDto {
    @ApiProperty({
        example: 0,
        description: "Bucket index (0-23 for day, 1-31 for month, 1-12 for year)",
    })
    time: number;

    @ApiProperty({ example: "00:00", description: "Formatted time label" })
    label: string;

    @ApiProperty({ example: 5 })
    count: number;
}

export class AnalyticsResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty({ enum: AnalyticsPeriod, example: AnalyticsPeriod.Day })
    period: AnalyticsPeriod;

    @ApiProperty({ example: 2026 })
    year: number;

    @ApiPropertyOptional({ example: 11 })
    month?: number;

    @ApiPropertyOptional({ example: 9 })
    day?: number;

    @ApiProperty({ example: 42, description: "Total count in the filtered period" })
    totalCount: number;

    @ApiProperty({ example: 120, description: "All-time total count" })
    allTimeCount: number;

    @ApiProperty({ type: [AnalyticsBucketDto] })
    data: AnalyticsBucketDto[];
}

export class PoiLanguageAnalyticsDto {
    @ApiProperty({ enum: Language, example: Language.Vietnamese })
    language: Language;

    @ApiProperty({ example: 15, description: "Total listens for this language in the period" })
    totalCount: number;

    @ApiProperty({ example: 50, description: "All-time listens for this language" })
    allTimeCount: number;

    @ApiProperty({ type: [AnalyticsBucketDto] })
    data: AnalyticsBucketDto[];
}

export class PoiListenAnalyticsResponseDto extends AnalyticsResponseDto {
    @ApiPropertyOptional({ enum: Language, example: Language.Vietnamese })
    language?: Language;

    @ApiProperty({ type: [PoiLanguageAnalyticsDto] })
    localizations: PoiLanguageAnalyticsDto[];
}
