import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

import { Language, Role, Status, SubmissionStatus } from "@/constants.js";

export class HealthResponseDto {
    @ApiProperty({ example: "ok" })
    status: string;

    @ApiProperty({ example: 12345 })
    uptime: number;
}

export class UserResponseDto {
    @ApiProperty({ example: "user_123" })
    id: string;

    @ApiProperty({ example: "Nguyen Van A" })
    name: string;

    @ApiProperty({ example: "user@example.com" })
    email: string;

    @ApiProperty({ example: true })
    emailVerified: boolean;

    @ApiProperty({ enum: Role, example: Role.User })
    role: string;

    @ApiProperty({ example: false })
    banned: boolean;

    @ApiPropertyOptional({ nullable: true, example: null })
    banReason: string | null;

    @ApiPropertyOptional({ nullable: true, example: null, type: String, format: "date-time" })
    banExpires: Date | null;

    @ApiPropertyOptional({ nullable: true, example: "avatar-hash" })
    image: string | null;

    @ApiProperty({ type: String, format: "date-time" })
    createdAt: Date;

    @ApiProperty({ type: String, format: "date-time" })
    updatedAt: Date;
}

export class MenuSummaryResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty()
    name: string;

    @ApiProperty()
    address: string;

    @ApiProperty({ example: 0 })
    visitCount: number;
}

export class PoiSummaryResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty()
    name: string;

    @ApiProperty({ example: 0 })
    listenCount: number;

    @ApiProperty({ example: 0 })
    visitCount: number;
}

export class PoiLocalizationResponseDto {
    @ApiProperty({ enum: Language, example: Language.Vietnamese })
    language: string;

    @ApiProperty()
    description: string;

    @ApiPropertyOptional({ nullable: true })
    audioPath: string | null;

    @ApiProperty({ example: 0 })
    listenCount: number;

    @ApiProperty({ example: 0 })
    visitCount: number;
}

export class PoiResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty()
    name: string;

    @ApiPropertyOptional()
    description?: string;

    @ApiProperty({ type: [String], example: ["image-hash"] })
    images: string[];

    @ApiProperty({ type: MenuSummaryResponseDto })
    menu: MenuSummaryResponseDto;

    @ApiProperty({ example: 0 })
    visitCount: number;

    @ApiProperty({ example: { x: 106.7, y: 10.76 } })
    location: { x: number; y: number };

    @ApiProperty({ example: 30 })
    geofenceRadius: number;

    @ApiProperty({ example: 0 })
    audioPriority: number;

    @ApiPropertyOptional({ enum: Status })
    audioStatus?: string;

    @ApiPropertyOptional()
    activationRequest?: boolean;

    @ApiPropertyOptional()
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

export class MenuResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty()
    name: string;

    @ApiProperty()
    address: string;

    @ApiPropertyOptional()
    description?: string;

    @ApiPropertyOptional({ nullable: true })
    image: string | null;

    @ApiProperty({ example: 0 })
    visitCount: number;

    @ApiPropertyOptional({ enum: Status })
    translateStatus?: string;

    @ApiPropertyOptional({ type: String, format: "date-time" })
    createdAt?: Date;

    @ApiPropertyOptional({ type: String, format: "date-time" })
    updatedAt?: Date;
}

export class MenuDetailResponseDto extends MenuResponseDto {
    @ApiProperty({ type: "array", items: { type: "object" } })
    localizations: Array<{ language: string; description: string }>;

    @ApiProperty({ type: [PoiSummaryResponseDto] })
    pois: PoiSummaryResponseDto[];
}

export class RegistrationResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty({ enum: SubmissionStatus })
    status: string;

    @ApiProperty()
    businessName: string;

    @ApiProperty()
    businessAddress: string;

    @ApiProperty()
    businessPhone: string;

    @ApiPropertyOptional({ nullable: true })
    adminNote: string | null;

    @ApiProperty({ type: String, format: "date-time" })
    createdAt: Date;
}

export class OwnerSummaryResponseDto {
    @ApiProperty()
    id: string;

    @ApiProperty()
    name: string;

    @ApiPropertyOptional({ nullable: true })
    image: string | null;
}

export class AdminRegistrationResponseDto extends RegistrationResponseDto {
    @ApiProperty({ type: OwnerSummaryResponseDto })
    owner: OwnerSummaryResponseDto;
}

export class NotificationResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty()
    message: string;

    @ApiPropertyOptional({ nullable: true })
    adminNote: string | null;

    @ApiProperty({ format: "uuid" })
    submissionId: string;

    @ApiProperty()
    isRead: boolean;

    @ApiProperty({ type: String, format: "date-time" })
    createdAt: Date;
}

export class SubmissionResponseDto {
    @ApiProperty({ format: "uuid" })
    id: string;

    @ApiProperty({ enum: SubmissionStatus })
    status: string;

    @ApiPropertyOptional({ nullable: true })
    adminNote: string | null;

    @ApiProperty({ type: PoiSummaryResponseDto })
    poi: Pick<PoiSummaryResponseDto, "id" | "name">;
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
