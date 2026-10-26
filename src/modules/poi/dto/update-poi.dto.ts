import { ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { IsNumber, IsOptional, IsString, Min } from "class-validator";

import { CreatePoiDto } from "./create-poi.dto.js";

export class UpdatePoiDto extends PartialType(CreatePoiDto) {
    @ApiPropertyOptional({
        description: "Mức độ ưu tiên phát âm thanh tại địa điểm (số càng cao, ưu tiên càng lớn)",
        example: 1,
        minimum: 0,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    audioPriority?: number;

    @ApiPropertyOptional({
        description: "Danh sách URL các ảnh cần xóa khỏi địa điểm",
        example: [
            "https://storage.example.com/poi/image1.jpg",
            "https://storage.example.com/poi/image2.jpg",
        ],
        type: [String],
    })
    @IsOptional()
    @IsString({ each: true })
    removedImages?: string[];
}
