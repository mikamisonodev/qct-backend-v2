import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateMenuDto {
    @ApiProperty({ example: "Banh Xeo Ba Hai" })
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: "123 Nguyen Tat Thanh, District 4" })
    address: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: "A traditional Vietnamese restaurant." })
    description: string;
}
