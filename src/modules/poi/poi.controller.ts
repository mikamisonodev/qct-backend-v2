import { Controller, Get, Inject, NotFoundException, Param } from "@nestjs/common";
import { AllowAnonymous, Roles } from "@thallesp/nestjs-better-auth";

import { DatabaseProviderKey } from "@/constants.js";
import { Language } from "@/db/schemas/index.js";

type SupportLanguage = (typeof Language.enumValues)[number];

@Controller("poi")
export class PoiController {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {}

    @AllowAnonymous()
    @Get(":id/language/:language")
    public async getById(@Param("id") id: string, @Param("language") language: SupportLanguage) {
        if (!Language.enumValues.includes(language)) {
            throw new NotFoundException("Language not supported");
        }

        const result = await this.db.query.poi.findFirst({
            where: { id },
            columns: {
                name: true,
                images: true,
                location: true,
            },
            with: {
                localizations: {
                    where: { language },
                    columns: {
                        description: true,
                        audioPath: true,
                    },
                },
                menu: {
                    columns: {
                        name: true,
                        image: true,
                    },
                    with: {
                        localizations: {
                            where: { language },
                            columns: {
                                description: true,
                            },
                        },
                    },
                },
            },
        });

        if (!result) throw new NotFoundException("POI not found");

        return result;
    }

    @Get()
    @Roles(["admin"])
    public async getAll() {
        return this.db.query.poi.findMany({
            columns: {
                id: true,
                name: true,
                images: true,
                location: true,
                createdAt: true,
            },
        });
    }
}
