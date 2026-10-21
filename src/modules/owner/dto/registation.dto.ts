import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class RegistrationDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(64)
    email: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(64)
    name: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(64)
    password: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(128)
    businessName: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(512)
    businessAddress: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(32)
    businessPhone: string;
}
