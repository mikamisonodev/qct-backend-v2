import { IsNotEmpty, IsString } from "class-validator";

export class RegistrationDto {
    @IsString()
    @IsNotEmpty()
    businessName: string;

    @IsString()
    @IsNotEmpty()
    businessAddress: string;

    @IsString()
    @IsNotEmpty()
    businessPhone: string;
}
