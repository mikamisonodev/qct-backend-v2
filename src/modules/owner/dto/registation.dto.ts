import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class RegistrationDto {
    @ApiProperty({
        description: "Tên doanh nghiệp / quán ăn",
        example: "Quán Phở Hòa",
        maxLength: 128,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(128)
    businessName: string;

    @ApiProperty({
        description: "Địa chỉ doanh nghiệp / quán ăn",
        example: "456 Đường Tôn Đản, Phường 8, Quận 4, TP.HCM",
        maxLength: 512,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(512)
    businessAddress: string;

    @ApiProperty({
        description: "Số điện thoại liên hệ doanh nghiệp",
        example: "0901234567",
        maxLength: 32,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(32)
    businessPhone: string;
}
