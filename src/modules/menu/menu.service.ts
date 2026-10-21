import { Inject, Injectable } from "@nestjs/common";

import { DatabaseProviderKey } from "@/constants.js";

@Injectable()
export class MenuService {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {}

    public getAll() {
        return this.db.query.poiMenu.findMany({
            columns: { id: true, name: true, image: true, createdAt: true },
        });
    }

    public getById(id: string) {
        return this.db.query.poiMenu.findFirst({
            where: { id },
            columns: { id: true, name: true, image: true, createdAt: true },
            with: {
                localizations: {
                    columns: { language: true, description: true },
                },
            },
        });
    }
}
