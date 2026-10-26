import { InjectQueue } from "@nestjs/bullmq";
import { Inject, Injectable } from "@nestjs/common";
import type { Queue } from "bullmq";
import crypto from "crypto";
import { and, eq } from "drizzle-orm";
import { EventEmitter } from "events";
import { fromEvent, merge } from "rxjs";

import { AssetsService } from "@/common/index.js";
import { DatabaseProviderKey } from "@/constants.js";
import { poiMenu } from "@/db/schemas/index.js";

import type { CreateMenuDto, UpdateMenuDto } from "./dto/index.js";

@Injectable()
export class MenuService extends EventEmitter {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        @InjectQueue("menu-translation") private readonly queue: Queue,
        private readonly assetService: AssetsService,
    ) {
        super({ captureRejections: true });
    }

    public async getAll(limit: number, offset: number) {
        return this.db.query.poiMenu.findMany({
            columns: { id: true, name: true, image: true, createdAt: true },
            limit,
            offset,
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

    public async getPoisByMenuId(menuId: string) {
        return this.db.query.poi.findMany({
            where: { menuId },
            columns: {
                id: true,
                name: true,
                images: true,
                location: true,
                createdAt: true,
                description: true,
            },
        });
    }

    public async getAllByOwner(ownerId: string) {
        return this.db.query.poiMenu.findMany({
            where: { ownerId },
            columns: {
                id: true,
                name: true,
                image: true,
                address: true,
                description: true,
                createdAt: true,
            },
        });
    }

    public async getByIdForOwner(id: string, ownerId: string) {
        return this.db.query.poiMenu.findFirst({
            where: { id, ownerId },
            columns: {
                id: true,
                name: true,
                image: true,
                description: true,
                address: true,
                createdAt: true,
            },
            with: { localizations: { columns: { language: true, description: true } } },
        });
    }

    public async create(ownerId: string, image: Express.Multer.File, data: CreateMenuDto) {
        const imageHash = crypto.createHash("md5").update(image.buffer).digest("hex");

        const [result] = await this.db
            .insert(poiMenu)
            .values({
                name: data.name,
                image: imageHash,
                address: data.address,
                description: data.description,
                ownerId,
            })
            .returning({
                id: poiMenu.id,
                name: poiMenu.name,
                image: poiMenu.image,
                address: poiMenu.address,
                description: poiMenu.description,
            });

        await this.assetService.upload(image.buffer, image.mimetype, `menu/${imageHash}.png`);

        await this.queue.add("menu-translation", {
            description: data.description,
            menuId: result.id,
        });

        return result;
    }

    public async update(
        id: string,
        ownerId: string,
        data: UpdateMenuDto,
        image?: Express.Multer.File,
    ) {
        const updateData: Partial<typeof poiMenu.$inferInsert> = data;

        if (image) {
            const imageHash = crypto.createHash("md5").update(image.buffer).digest("hex");
            updateData.image = imageHash;
        }

        const result = await this.db
            .update(poiMenu)
            .set(updateData)
            .where(and(eq(poiMenu.id, id), eq(poiMenu.ownerId, ownerId)))
            .returning({
                id: poiMenu.id,
                name: poiMenu.name,
                image: poiMenu.image,
                address: poiMenu.address,
                description: poiMenu.description,
            });

        if (!result.length) return;
        if (image && updateData.image) {
            await this.assetService.delete(`menu/${result[0].image}.png`);

            await this.assetService.upload(
                image.stream,
                image.mimetype,
                `menu/${updateData.image}.png`,
            );
        }

        if (data.description) {
            await this.queue.add("menu-translation", {
                description: data.description,
                menuId: id,
            });
        }

        return result[0];
    }

    public async delete(id: string, ownerId: string) {
        const result = await this.db
            .delete(poiMenu)
            .where(and(eq(poiMenu.id, id), eq(poiMenu.ownerId, ownerId)))
            .returning({ id: poiMenu.id, image: poiMenu.image });

        if (result.length) {
            await this.assetService.delete(`menu/${result[0].image}.png`);
        }

        return result.at(0);
    }

    public async getMenuTranslationTaskStream(ownerId: string) {
        const $progress = fromEvent(this, `task:${ownerId}:progress`);
        const $completed = fromEvent(this, `task:${ownerId}:completed`);
        const $failed = fromEvent(this, `task:${ownerId}:failed`);

        return merge($progress, $completed, $failed);
    }
}
