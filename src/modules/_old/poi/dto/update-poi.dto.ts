import { ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { CreatePoiDto } from "./create-poi.dto.js";

export class UpdatePoiDto extends PartialType(CreatePoiDto) {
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
