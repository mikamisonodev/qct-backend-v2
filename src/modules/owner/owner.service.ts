import { Inject, Injectable } from "@nestjs/common";
import { EventEmitter } from "events";

import { DatabaseProviderKey } from "@/constants.js";
import { ownerRegistration, poiSubmission } from "@/db/schemas/index.js";

type CreateOwnerRegistrationInput = {
    businessName: string;
    businessAddress: string;
    businessPhone: string;
};

type CreatePoiSubmissionInput = {
    name?: string;
    description?: string;
    location?: { x: number; y: number };
    menuId?: string;
    addedImages?: string[];
    removedImages?: string[];
    audioPriority?: number;
};

@Injectable()
export class OwnerService extends EventEmitter {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {
        super({ captureRejections: true });
    }

    public async createRegistration(userId: string, input: CreateOwnerRegistrationInput) {
        await this.db.insert(ownerRegistration).values({
            businessAddress: input.businessAddress,
            businessName: input.businessName,
            businessPhone: input.businessPhone,
            userId,
        });
    }

    public async createPoiSubmission(
        ownerId: string,
        action: "activation" | "update" | "delete",
        poiId: string,
        data: CreatePoiSubmissionInput = {},
    ) {
        await this.db.insert(poiSubmission).values({
            action,
            name: data.name,
            description: data.description,
            menuId: data.menuId,
            location: data.location,
            addedImages: data.addedImages,
            removedImages: data.removedImages,
            audioPriority: data.audioPriority,
            ownerId,
            poiId,
        });
    }

    public async getNotifications(userId: string, limit: number, offset: number) {
        return this.db.query.ownerNotification.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            limit,
            offset,
        });
    }
}
