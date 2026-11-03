import { PartialType } from "@nestjs/mapped-types";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

import { CreatePoiDto } from "./create-poi.dto.js";

export class UpdatePoiDto extends PartialType(CreatePoiDto) {
    @IsOptional()
    @IsNotEmpty({ each: true })
    @IsString({ each: true })
    removeImages?: string[];
}
