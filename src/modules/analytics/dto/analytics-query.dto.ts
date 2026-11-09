import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsEnum, IsInt, IsOptional, Max, Min } from "class-validator";

import { AnalyticsPeriod, Language } from "@/constants.js";

export class AnalyticsQueryDto {
    @IsOptional()
    @IsEnum(AnalyticsPeriod)
    @ApiPropertyOptional({
        enum: AnalyticsPeriod,
        default: AnalyticsPeriod.Day,
        example: AnalyticsPeriod.Day,
        description:
            "Time granularity filter: 'day' (each hour in day), 'month' (each day in month), 'year' (each month in year)",
    })
    period?: AnalyticsPeriod = AnalyticsPeriod.Day;

    @IsOptional()
    @IsDateString()
    @ApiPropertyOptional({
        type: String,
        example: "2026-11-09",
        description: "Reference ISO date string (YYYY-MM-DD). Defaults to the current date.",
    })
    date?: string;

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(31)
    @ApiPropertyOptional({
        type: Number,
        minimum: 1,
        maximum: 31,
        example: 9,
        description: "Optional day of month (1-31). Overrides the day from 'date'.",
    })
    day?: number;

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(12)
    @ApiPropertyOptional({
        type: Number,
        minimum: 1,
        maximum: 12,
        example: 11,
        description: "Optional month of year (1-12). Overrides the month from 'date'.",
    })
    month?: number;

    @IsOptional()
    @IsInt()
    @Min(1970)
    @Max(2100)
    @ApiPropertyOptional({
        type: Number,
        minimum: 1970,
        maximum: 2100,
        example: 2026,
        description: "Optional year (e.g. 2026). Overrides the year from 'date'.",
    })
    year?: number;
}

export class PoiListenAnalyticsQueryDto extends AnalyticsQueryDto {
    @IsOptional()
    @IsEnum(Language)
    @ApiPropertyOptional({
        enum: Language,
        example: Language.Vietnamese,
        description: "Optional language filter for localization listen count.",
    })
    language?: Language;
}
