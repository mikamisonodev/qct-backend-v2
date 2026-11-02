import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength } from "class-validator";

export class SubmissionDto {
    @ApiPropertyOptional({
        description: "Ghi chú của admin về quyết định duyệt/từ chối",
        example: "Thông tin địa điểm chưa chính xác, vui lòng cập nhật lại.",
        maxLength: 2048,
    })
    @IsOptional()
    @IsString()
    @MaxLength(2048, { message: "Admin note must not exceed 2048 characters" })
    adminNote?: string;
}
