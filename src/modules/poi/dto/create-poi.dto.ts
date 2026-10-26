import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CreatePoiDto {
    @ApiProperty({
        description: "Tên địa điểm du lịch ẩm thực",
        example: "Quán Cơm Tấm Bụi Sài Gòn",
    })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({
        description: "Mô tả chi tiết về địa điểm",
        example: "Quán cơm tấm nổi tiếng với sườn nướng than hoa, chả trứng và bì heo giòn.",
    })
    @IsNotEmpty()
    @IsString()
    description: string;

    @ApiProperty({
        description: "Tọa độ [kinh độ, vĩ độ] của địa điểm",
        example: [106.7004, 10.7578],
        type: [Number],
    })
    @IsNotEmpty()
    @IsNumber({}, { each: true })
    location: [number, number];

    @ApiPropertyOptional({
        description: "ID của thực đơn liên kết với địa điểm",
        example: "cm1abc123def456",
    })
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    menuId?: string;
}
