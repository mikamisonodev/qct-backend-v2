import { PartialType } from "@nestjs/mapped-types";
import { IsNumber, IsOptional, IsString, Min } from "class-validator";

import { CreatePoiDto } from "./create-poi.dto.js";

export class UpdatePoiDto extends PartialType(CreatePoiDto) {
    @IsOptional()
    @IsNumber()
    @Min(0)
    audioPriority?: number;

    @IsOptional()
    @IsString({ each: true })
    removedImages?: string[];
}
