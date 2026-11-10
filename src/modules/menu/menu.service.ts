import { InjectQueue } from "@nestjs/bullmq";
import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Queue } from "bullmq";
import { createHash, randomUUID } from "crypto";
import { EventEmitter } from "events";

import { AssetsService } from "@/common/index.js";
import { DatabaseProviderKey } from "@/constants.js";

import { CreateMenuDto, UpdateMenuDto } from "./dto/index.js";

@Injectable()
export class MenuService extends EventEmitter {
    public readonly rooms = new Map<string, Set<string>>();

    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        @InjectQueue("menu-translation") private readonly queue: Queue,
        private readonly assetsService: AssetsService,
    ) {
        super({ captureRejections: true });

        // Set the maximum number of listeners to 0 (unlimited) to avoid memory leak warnings
        this.setMaxListeners(0);
    }

    public getRoomJoinedCount(menuId: string) {
        const room = this.rooms.get(menuId);
        return room ? room.size : 0;
    }

    public async recordVisit(menuId: string) {
        const recordedAt = new Date();
        recordedAt.setMinutes(0, 0, 0);

        const menuResult = await this.db.transaction(async tx => {
            const menu = await tx.poiMenu.update({
                where: { id: menuId },
                data: { visitCount: { increment: 1 } },
                select: { visitCount: true },
            });

            if (menu) {
                await tx.poiMenuVisit.upsert({
                    where: { menuId, recordedAt },
                    create: { menuId, recordedAt, count: 1 },
                    update: { count: { increment: 1 } },
                });
            }

            return menu;
        });

        if (!menuResult) {
            throw new NotFoundException();
        }

        return { count: menuResult.visitCount };
    }

    public async createRoomSession(menuId: string) {
        await this.recordVisit(menuId);

        const sessionId = randomUUID();

        let room = this.rooms.get(menuId);

        if (!room) {
            room = new Set<string>();
            this.rooms.set(menuId, room);
        }

        const activeRoom = room;

        activeRoom.add(sessionId);

        this.emit(`menu-room:${menuId}`, activeRoom.size);

        let closed = false;

        return {
            close: () => {
                if (closed) return;

                closed = true;

                activeRoom.delete(sessionId);

                // Chỉ xóa nếu Map vẫn đang tham chiếu đến room này.
                if (this.rooms.get(menuId) === activeRoom && activeRoom.size === 0) {
                    this.rooms.delete(menuId);
                }

                this.emit(`menu-room:${menuId}`, this.getRoomJoinedCount(menuId));
            },
        };
    }

    public async getAll(take: number, skip: number, ownerId?: string) {
        return this.db.poiMenu.findMany({
            where: ownerId ? { ownerId } : {},
            take,
            skip,
            select: {
                id: true,
                name: true,
                address: true,
                translateStatus: !!ownerId,
                description: !!ownerId,
                image: true,
                visitCount: true,
                createdAt: !!ownerId,
                updatedAt: !!ownerId,
            },
        });
    }

    public async getById(id: string, ownerId?: string) {
        return this.db.poiMenu.findFirst({
            where: ownerId ? { id, ownerId } : { id },
            select: {
                id: true,
                name: true,
                address: true,
                translateStatus: !!ownerId,
                image: true,
                visitCount: true,
                createdAt: !!ownerId,
                updatedAt: !!ownerId,
                localizations: {
                    select: {
                        language: true,
                        description: true,
                    },
                },
                pois: {
                    select: {
                        id: true,
                        name: true,
                        visitCount: true,
                    },
                },
            },
        });
    }

    public async create(ownerId: string, data: CreateMenuDto, image?: Express.Multer.File) {
        let imageHash: string | undefined;

        if (image) {
            imageHash = createHash("sha256").update(image.buffer).digest("hex");

            await this.assetsService.upload(image.buffer, image.mimetype, `menu/${imageHash}`);
        }

        const result = await this.db.poiMenu.create({
            data: {
                ownerId,
                name: data.name,
                address: data.address,
                description: data.description,
                image: imageHash,
                pois: {
                    connect: [],
                },
            },
        });

        await this.queue.add("menu-translation", {
            description: result.description,
            menuId: result.id,
            ownerId,
        });

        return result;
    }

    public async update(
        id: string,
        ownerId: string,
        image?: Express.Multer.File,
        data: UpdateMenuDto = {},
    ) {
        let imageHash: string | undefined;

        if (image) {
            imageHash = createHash("sha256").update(image.buffer).digest("hex");

            const existingMenu = await this.db.poiMenu.findUnique({
                where: { id, ownerId },
                select: { image: true },
            });

            if (!existingMenu) {
                throw new NotFoundException();
            }

            if (existingMenu.image) {
                await this.assetsService.delete(`menu/${existingMenu.image}`);
            }

            await this.assetsService.upload(image.buffer, image.mimetype, `menu/${imageHash}`);
        }

        if (data.description) {
            await this.queue.add("menu-translation", {
                description: data.description,
                menuId: id,
                ownerId,
            });
        }

        return this.db.poiMenu.update({
            where: { id, ownerId },
            data: {
                name: data.name,
                address: data.address,
                description: data.description,
                image: imageHash,
            },
        });
    }

    public async delete(id: string, ownerId: string) {
        const poi = await this.db.poiMenu.delete({ where: { id, ownerId } });

        if (!poi) {
            throw new NotFoundException();
        }

        if (poi.image) {
            await this.assetsService.delete(`menu/${poi.image}`);
        }

        return poi;
    }
}
