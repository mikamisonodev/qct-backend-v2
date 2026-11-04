import { ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

import { CreatePoiDto } from "./create-poi.dto.js";

export class UpdatePoiDto extends PartialType(CreatePoiDto) {
    @ApiPropertyOptional({ type: [String], example: ["image-hash"] })
    @IsOptional()
    @IsNotEmpty({ each: true })
    @IsString({ each: true })
    removeImages?: string[];
}
