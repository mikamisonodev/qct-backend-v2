import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateMenuDto {
    @ApiProperty({
        description: "Tên của món ăn / thực đơn",
        example: "Phở Bò Tái Chín",
    })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({
        description: "Địa chỉ nơi bán món ăn",
        example: "123 Đường Nguyễn Tất Thành, Phường 1, Quận 4",
    })
    @IsNotEmpty()
    @IsString()
    address: string;

    @ApiProperty({
        description: "Mô tả chi tiết về món ăn / thực đơn",
        example: "Phở bò truyền thống với nước dùng hầm xương 12 tiếng, thịt bò tái chín mềm.",
    })
    @IsNotEmpty()
    @IsString()
    description: string;
}
