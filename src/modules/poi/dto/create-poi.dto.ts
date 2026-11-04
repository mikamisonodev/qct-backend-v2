import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID } from "class-validator";

export class CreatePoiDto {
    @ApiProperty({ example: "Ben Nghe Wharf" })
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsString()
    @ApiProperty({ example: "A local cultural attraction." })
    description: string;

    @IsNotEmpty()
    @IsString()
    @IsUUID()
    @ApiProperty({ format: "uuid" })
    menuId: string;

    @IsNotEmpty()
    @IsNumber()
    @ApiProperty({ example: 10.76 })
    latitude: number;

    @IsNotEmpty()
    @IsNumber()
    @ApiProperty({ example: 106.7 })
    longitude: number;

    @IsOptional()
    @IsNumber()
    @ApiPropertyOptional({ example: 30, default: 30 })
    geofenceRadius?: number;

    @IsOptional()
    @IsNumber()
    @ApiPropertyOptional({ example: 0, default: 0 })
    audioPriority?: number;
}
