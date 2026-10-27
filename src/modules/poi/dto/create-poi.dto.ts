import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";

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
        description: "Vĩ độ của địa điểm",
        example: 10.7578,
    })
    @IsNotEmpty()
    @IsNumber()
    latitude: number;

    @ApiProperty({
        description: "Kinh độ của địa điểm",
        example: 106.7004,
    })
    @IsNotEmpty()
    @IsNumber()
    longitude: number;

    @ApiPropertyOptional({
        description: "Bán kính vùng địa lý quanh địa điểm (tính bằng mét)",
        example: 30,
        default: 30,
        minimum: 1,
    })
    @IsOptional()
    @IsNumber()
    @Min(1)
    geofenceRadius?: number;

    @ApiPropertyOptional({
        description: "Mức độ ưu tiên phát âm thanh tại địa điểm (số càng cao, ưu tiên càng lớn)",
        example: 1,
        minimum: 0,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    audioPriority?: number;

    @ApiPropertyOptional({
        description: "ID của thực đơn liên kết với địa điểm",
        example: "cm1abc123def456",
    })
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    menuId?: string;
}
