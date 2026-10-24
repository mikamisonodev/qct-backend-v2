import { IsOptional, IsString, MaxLength } from "class-validator";

export class SubmissionDto {
    @IsOptional()
    @IsString()
    @MaxLength(2048, { message: "Admin note must not exceed 2048 characters" })
    adminNote?: string;
}
