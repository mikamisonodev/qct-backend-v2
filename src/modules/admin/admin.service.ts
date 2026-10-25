import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { EventEmitter } from "events";

import { DatabaseProviderKey } from "@/constants.js";
import {
    ownerNotification,
    ownerRegistration,
    poi,
    poiSubmission,
    user,
} from "@/db/schemas/index.js";

@Injectable()
export class AdminService extends EventEmitter {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {
        super({ captureRejections: true });
    }

    public async getPoiSubmissions(orderBy: "asc" | "desc", limit: number, offset: number) {
        return this.db.query.poiSubmission.findMany({
            orderBy: { createdAt: orderBy },
            limit,
            offset,
            with: {
                owner: {
                    columns: {
                        id: true,
                        name: true,
                        image: true,
                    },
                },
            },
        });
    }

    public async getPoiSubmission(id: string) {
        return this.db.query.poi.findFirst({
            where: { id },
            with: {
                owner: {
                    columns: {
                        id: true,
                        name: true,
                        image: true,
                        email: true,
                        createdAt: true,
                        emailVerified: true,
                    },
                },
                menu: {
                    columns: {
                        id: true,
                        address: true,
                        description: true,
                        image: true,
                        name: true,
                    },
                },
            },
        });
    }

    public async getOwnerRegistations(orderBy: "asc" | "desc", limit: number, offset: number) {
        return this.db.query.ownerRegistration.findMany({
            orderBy: { createdAt: orderBy },
            limit,
            offset,
            with: {
                owner: {
                    columns: {
                        id: true,
                        name: true,
                        image: true,
                    },
                },
            },
        });
    }

    public async getOwnerRegistation(id: string) {
        return this.db.query.ownerRegistration.findFirst({
            where: { id },
            with: {
                owner: {
                    columns: {
                        id: true,
                        name: true,
                        image: true,
                        email: true,
                        createdAt: true,
                        emailVerified: true,
                    },
                },
            },
        });
    }

    public async updatePoiSubmissionStatus(
        id: string,
        status: "approved" | "rejected",
        adminNote?: string,
    ) {
        const submission = await this.db.transaction(async tx => {
            const result = await this.db
                .update(poiSubmission)
                .set({ status })
                .where(eq(poiSubmission.id, id))
                .returning({
                    id: poiSubmission.id,
                    ownerId: poiSubmission.ownerId,
                    action: poiSubmission.action,
                    name: poiSubmission.name,
                    description: poiSubmission.description,
                    location: poiSubmission.location,
                    images: poiSubmission.images,
                    poiId: poiSubmission.poiId,
                });

            if (!result.length) {
                throw new NotFoundException(`POI submission with ID ${id} not found`);
            }

            const [sub] = result;

            switch (sub.action) {
                case "create": {
                    await tx.insert(poi).values({
                        description: sub.description,
                        location: sub.location,
                        ownerId: sub.ownerId,
                        name: sub.name,
                    });

                    break;
                }
                case "update": {
                    await tx
                        .update(poi)
                        .set({
                            description: sub.description,
                            location: sub.location,
                            name: sub.name,
                        })
                        .where(eq(poi.id, sub.poiId!));

                    break;
                }
                case "delete": {
                    await tx.delete(poi).where(eq(poi.id, sub.poiId!));

                    break;
                }
            }

            return sub;
        });

        await this.sendNotificationToOwner(
            submission.ownerId,
            submission.id,
            `Your registration has been ${status}.`,
            adminNote,
        );
    }

    public async updateOwnerRegistrationStatus(
        id: string,
        status: "approved" | "rejected",
        adminNote?: string,
    ) {
        const submission = await this.db.transaction(async tx => {
            const result = await tx
                .update(ownerRegistration)
                .set({ status })
                .where(eq(ownerRegistration.id, id))
                .returning({
                    id: ownerRegistration.id,
                    userId: ownerRegistration.userId,
                });

            if (!result.length) {
                throw new NotFoundException(`Owner registration with ID ${id} not found`);
            }

            if (status === "approved") {
                await tx.update(user).set({ isPoiOwnerVerified: true });
            }

            return result[0];
        });

        await this.sendNotificationToOwner(
            submission.userId,
            submission.id,
            `Your registration has been ${status}.`,
            adminNote,
        );
    }

    public async sendNotificationToOwner(
        ownerId: string,
        submissionId: string,
        message: string,
        adminNote?: string,
    ) {
        await this.db.insert(ownerNotification).values({
            userId: ownerId,
            submissionId,
            message,
            adminNote,
        });
    }
}
