import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class RegistrationDto {
    @ApiProperty({ example: "Ba Sau Restaurant" })
    @IsString()
    @IsNotEmpty()
    businessName: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: "123 Ton Dan, District 4" })
    businessAddress: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: "+84901234567" })
    businessPhone: string;
}
