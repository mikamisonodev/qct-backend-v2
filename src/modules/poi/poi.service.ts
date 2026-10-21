import { Inject, Injectable } from "@nestjs/common";

import { DatabaseProviderKey } from "@/constants.js";

@Injectable()
export class PoiService {
    constructor(@Inject(DatabaseProviderKey) db: App.Database) {}

    public async fetch(id: string) {}

    public async create() {}

    public async update(id: string) {}

    public async delete(id: string) {}
}
