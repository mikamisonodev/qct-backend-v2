import { Inject, Injectable } from "@nestjs/common";

import { DatabaseProviderKey } from "@/constants.js";

type GetOptions = {
    checkActive?: boolean;
    detail?: boolean;
};

@Injectable()
export class PoiService {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {}

    public getAll(id: string, options: GetOptions = {}) {
        return this.db.query.poi.findFirst({
            where: options.checkActive ? { id, isActive: true } : { id },
            columns: {
                id: true,
                name: true,
                images: true,
                location: true,
                createdAt: true,
                activationRequest: options.detail,
                audioStatus: options.detail,
                isActive: options.detail,
                updatedAt: options.detail,
            },
        });
    }

    public getById(id: string, options: GetOptions = {}) {
        const withColumns: Record<string, unknown> = {
            localizations: {
                columns: {
                    audioPath: true,
                    description: true,
                    language: true,
                },
            },
        };

        if (options.detail) {
            withColumns.owner = {
                columns: {
                    id: true,
                    name: true,
                    image: true,
                },
            };

            withColumns.menu = {
                columns: {
                    name: true,
                    id: true,
                },
            };
        }

        return this.db.query.poi.findFirst({
            where: options.checkActive ? { id, isActive: true } : { id },
            columns: {
                id: true,
                name: true,
                images: true,
                location: true,
                createdAt: true,
                activationRequest: options.detail,
                audioStatus: options.detail,
                isActive: options.detail,
                updatedAt: options.detail,
            },
            with: withColumns,
        });
    }
}
