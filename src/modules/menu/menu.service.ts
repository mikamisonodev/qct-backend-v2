import { InjectQueue } from "@nestjs/bullmq";
import { Inject, Injectable } from "@nestjs/common";
import type { Queue } from "bullmq";
import { and, eq } from "drizzle-orm";

import { DatabaseProviderKey } from "@/constants.js";
import { poiMenu } from "@/db/schemas/index.js";

import type { CreateMenuDto, UpdateMenuDto } from "./dto/index.js";

@Injectable()
export class MenuService {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        @InjectQueue("menu-translation") private readonly queue: Queue,
    ) {}

    public async getAll() {
        return this.db.query.poiMenu.findMany({
            columns: { id: true, name: true, image: true, createdAt: true },
        });
    }

    public async getById(id: string) {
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

    public async getAllByOwner(ownerId: string) {
        return this.db.query.poiMenu.findMany({
            where: { ownerId },
            columns: { id: true, name: true, image: true, address: true, createdAt: true },
        });
    }

    public async getByIdForOwner(id: string, ownerId: string) {
        return this.db.query.poiMenu.findFirst({
            where: { id, ownerId },
            columns: { id: true, name: true, image: true, address: true, createdAt: true },
            with: { localizations: { columns: { language: true, description: true } } },
        });
    }

    public async create(ownerId: string, data: CreateMenuDto) {}

    public async update(id: string, ownerId: string, data: UpdateMenuDto) {}

    public async delete(id: string, ownerId: string) {
        const result = await this.db
            .delete(poiMenu)
            .where(and(eq(poiMenu.id, id), eq(poiMenu.ownerId, ownerId)))
            .returning({ id: poiMenu.id });

        return result[0];
    }
}
