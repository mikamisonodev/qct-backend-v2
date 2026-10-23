import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CreatePoiDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsString()
    description: string;

    @IsNotEmpty()
    @IsString()
    address: string;

    @IsNotEmpty()
    @IsNumber({}, { each: true })
    location: [number, number];

    @IsOptional()
    @IsNotEmpty()
    @IsString()
    menuId?: string;
}
