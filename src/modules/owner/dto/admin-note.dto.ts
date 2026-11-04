import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class AdminNoteDto {
    @ApiPropertyOptional({ example: "Approved after review." })
    @IsOptional()
    @IsString()
    adminNote?: string;
}
