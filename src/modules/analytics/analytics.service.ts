import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";

import { AnalyticsBucketDto } from "@/common/swagger.js";
import { AnalyticsPeriod, DatabaseProviderKey, Language } from "@/constants.js";
import { LanguageEnum } from "@/db/schemas/index.js";

import { AnalyticsQueryDto, PoiListenAnalyticsQueryDto } from "./dto/index.js";

interface ResolvedDateFilter {
    period: AnalyticsPeriod;
    year: number;
    month: number;
    day: number;
    daysInMonth: number;
    startDate: Date;
    endDate: Date;
}

@Injectable()
export class AnalyticsService {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {}

    private resolveDateFilter(query: AnalyticsQueryDto): ResolvedDateFilter {
        const period = query.period ?? AnalyticsPeriod.Day;
        const now = new Date();

        let year = now.getFullYear();
        let month = now.getMonth() + 1;
        let day = now.getDate();

        if (query.date) {
            const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(query.date);
            if (dateOnlyMatch) {
                year = Number(dateOnlyMatch[1]);
                month = Number(dateOnlyMatch[2]);
                day = Number(dateOnlyMatch[3]);
            } else {
                const parsed = new Date(query.date);
                if (Number.isNaN(parsed.getTime())) {
                    throw new BadRequestException("Invalid date parameter");
                }
                year = parsed.getFullYear();
                month = parsed.getMonth() + 1;
                day = parsed.getDate();
            }
        }

        if (query.year !== undefined) {
            year = query.year;
        }
        if (query.month !== undefined) {
            month = query.month;
        }
        if (query.day !== undefined) {
            day = query.day;
        }

        const daysInMonth = new Date(year, month, 0).getDate();
        if (period === AnalyticsPeriod.Day && (day < 1 || day > daysInMonth)) {
            throw new BadRequestException(
                `Invalid day ${day} for ${year}-${String(month).padStart(2, "0")}`,
            );
        }

        let startDate: Date;
        let endDate: Date;

        switch (period) {
            case AnalyticsPeriod.Day: {
                startDate = new Date(year, month - 1, day, 0, 0, 0, 0);
                endDate = new Date(year, month - 1, day + 1, 0, 0, 0, 0);
                break;
            }
            case AnalyticsPeriod.Month: {
                startDate = new Date(year, month - 1, 1, 0, 0, 0, 0);
                endDate = new Date(year, month, 1, 0, 0, 0, 0);
                break;
            }
            case AnalyticsPeriod.Year: {
                startDate = new Date(year, 0, 1, 0, 0, 0, 0);
                endDate = new Date(year + 1, 0, 1, 0, 0, 0, 0);
                break;
            }
        }

        return { period, year, month, day, daysInMonth, startDate, endDate };
    }

    private buildBuckets(
        filter: ResolvedDateFilter,
        records: { recordedAt: Date; count: number }[],
    ): { totalCount: number; data: AnalyticsBucketDto[] } {
        const { period, year, month, daysInMonth } = filter;
        const data: AnalyticsBucketDto[] = [];

        switch (period) {
            case AnalyticsPeriod.Day: {
                for (let hour = 0; hour < 24; hour++) {
                    data.push({
                        time: hour,
                        label: `${String(hour).padStart(2, "0")}:00`,
                        count: 0,
                    });
                }

                for (const record of records) {
                    const hour = record.recordedAt.getHours();
                    if (data[hour]) {
                        data[hour].count += record.count;
                    }
                }

                break;
            }
            case AnalyticsPeriod.Month: {
                const monthStr = String(month).padStart(2, "0");
                for (let d = 1; d <= daysInMonth; d++) {
                    data.push({
                        time: d,
                        label: `${year}-${monthStr}-${String(d).padStart(2, "0")}`,
                        count: 0,
                    });
                }

                for (const record of records) {
                    const d = record.recordedAt.getDate();
                    if (data[d - 1]) {
                        data[d - 1].count += record.count;
                    }
                }

                break;
            }
            case AnalyticsPeriod.Year: {
                for (let m = 1; m <= 12; m++) {
                    data.push({
                        time: m,
                        label: `${year}-${String(m).padStart(2, "0")}`,
                        count: 0,
                    });
                }

                for (const record of records) {
                    const m = record.recordedAt.getMonth() + 1;
                    if (data[m - 1]) {
                        data[m - 1].count += record.count;
                    }
                }

                break;
            }
        }

        const totalCount = data.reduce((sum, item) => sum + item.count, 0);

        return { totalCount, data };
    }

    public async getPoiVisitAnalytics(poiId: string, query: AnalyticsQueryDto, ownerId?: string) {
        const filter = this.resolveDateFilter(query);

        const poi = await this.db.poi.findFirst({
            where: ownerId ? { id: poiId, ownerId } : { id: poiId },
            select: {
                id: true,
                visitCount: true,
                visits: {
                    where: {
                        recordedAt: {
                            gte: filter.startDate,
                            lt: filter.endDate,
                        },
                    },
                    select: {
                        recordedAt: true,
                        count: true,
                    },
                },
            },
        });

        if (!poi) {
            throw new NotFoundException("POI not found");
        }

        const { totalCount, data } = this.buildBuckets(filter, poi.visits);

        return {
            id: poi.id,
            period: filter.period,
            year: filter.year,
            ...(filter.period !== AnalyticsPeriod.Year ? { month: filter.month } : {}),
            ...(filter.period === AnalyticsPeriod.Day ? { day: filter.day } : {}),
            totalCount,
            allTimeCount: poi.visitCount,
            data,
        };
    }

    public async getPoiListenAnalytics(
        poiId: string,
        query: PoiListenAnalyticsQueryDto,
        ownerId?: string,
    ) {
        const filter = this.resolveDateFilter(query);

        const poi = await this.db.poi.findFirst({
            where: ownerId ? { id: poiId, ownerId } : { id: poiId },
            select: {
                id: true,
                localizations: {
                    select: {
                        language: true,
                        listenCount: true,
                    },
                },
                localizationListens: {
                    where: {
                        ...(query.language ? { language: query.language } : {}),
                        recordedAt: {
                            gte: filter.startDate,
                            lt: filter.endDate,
                        },
                    },
                    select: {
                        language: true,
                        recordedAt: true,
                        count: true,
                    },
                },
            },
        });

        if (!poi) {
            throw new NotFoundException("POI not found");
        }

        const languages: Language[] = query.language
            ? [query.language]
            : (LanguageEnum.enumValues as Language[]);

        const allTimeByLanguage = new Map<string, number>();
        for (const loc of poi.localizations) {
            allTimeByLanguage.set(loc.language, loc.listenCount);
        }

        const localizations = languages.map(language => {
            const langRecords = poi.localizationListens.filter(r => r.language === language);
            const { totalCount, data } = this.buildBuckets(filter, langRecords);

            return {
                language,
                totalCount,
                allTimeCount: allTimeByLanguage.get(language) ?? 0,
                data,
            };
        });

        const { totalCount, data } = this.buildBuckets(filter, poi.localizationListens);
        const allTimeCount = localizations.reduce((sum, loc) => sum + loc.allTimeCount, 0);

        return {
            id: poi.id,
            period: filter.period,
            year: filter.year,
            ...(filter.period !== AnalyticsPeriod.Year ? { month: filter.month } : {}),
            ...(filter.period === AnalyticsPeriod.Day ? { day: filter.day } : {}),
            ...(query.language ? { language: query.language } : {}),
            totalCount,
            allTimeCount,
            data,
            localizations,
        };
    }

    public async getMenuVisitAnalytics(menuId: string, query: AnalyticsQueryDto, ownerId?: string) {
        const filter = this.resolveDateFilter(query);

        const menu = await this.db.poiMenu.findFirst({
            where: ownerId ? { id: menuId, ownerId } : { id: menuId },
            select: {
                id: true,
                visitCount: true,
                visits: {
                    where: {
                        recordedAt: {
                            gte: filter.startDate,
                            lt: filter.endDate,
                        },
                    },
                    select: {
                        recordedAt: true,
                        count: true,
                    },
                },
            },
        });

        if (!menu) {
            throw new NotFoundException("Menu not found");
        }

        const { totalCount, data } = this.buildBuckets(filter, menu.visits);

        return {
            id: menu.id,
            period: filter.period,
            year: filter.year,
            ...(filter.period !== AnalyticsPeriod.Year ? { month: filter.month } : {}),
            ...(filter.period === AnalyticsPeriod.Day ? { day: filter.day } : {}),
            totalCount,
            allTimeCount: menu.visitCount,
            data,
        };
    }
}
