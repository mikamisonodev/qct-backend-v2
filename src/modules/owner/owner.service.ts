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
    geofenceRadius?: number;
};

@Injectable()
export class OwnerService extends EventEmitter {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {
        super({ captureRejections: true });
    }

    public async getRegistration(userId: string, limit: number, offset: number) {
        return this.db.query.ownerRegistration.findMany({
            where: { userId },
            limit,
            offset,
            columns: {
                id: true,
                businessName: true,
                businessAddress: true,
                businessPhone: true,
                status: true,
                adminNote: true,
                createdAt: true,
            },
        });
    }

    public async getPoiSubmissions(ownerId: string, limit: number, offset: number) {
        return this.db.query.poiSubmission.findMany({
            where: { ownerId },
            limit,
            offset,
            columns: {
                id: true,
                status: true,
                action: true,
                createdAt: true,
            },
            with: {
                poi: {
                    columns: {
                        name: true,
                    },
                },
                menu: {
                    columns: {
                        name: true,
                    },
                },
            },
        });
    }

    public async getPoiSubmissionById(ownerId: string, submissionId: string) {
        return this.db.query.poiSubmission.findFirst({
            where: { ownerId, id: submissionId },
            columns: {
                id: true,
                name: true,
                description: true,
                status: true,
                action: true,
                createdAt: true,
                location: true,
                addedImages: true,
                removedImages: true,
                audioPriority: true,
                geofenceRadius: true,
                adminNote: true,
            },
            with: {
                poi: {
                    columns: {
                        id: true,
                        name: true,
                        description: true,
                        createdAt: true,
                        location: true,
                        audioPriority: true,
                        geofenceRadius: true,
                        audioStatus: true,
                        images: true,
                    },
                },
                menu: {
                    columns: {
                        id: true,
                        address: true,
                        name: true,
                        description: true,
                        image: true,
                        translateStatus: true,
                        createdAt: true,
                    },
                },
            },
        });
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
            geofenceRadius: data.geofenceRadius,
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
