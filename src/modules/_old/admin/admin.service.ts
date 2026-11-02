import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { eq } from "drizzle-orm";

import { AssetsService } from "@/common/index.js";
import { DatabaseProviderKey } from "@/constants.js";
import {
    ownerNotification,
    ownerRegistration,
    poi,
    poiSubmission,
    user,
} from "@/db/schemas/index.js";
import { OwnerService } from "@/modules/_old/owner/owner.service.js";

import { SubmissionStatusFilter } from "./dto/index.js";

@Injectable()
export class AdminService {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        private readonly assetsService: AssetsService,
        private readonly ownerService: OwnerService,
    ) {}

    public async getPoiSubmissions(
        orderBy: "asc" | "desc",
        limit: number,
        offset: number,
        status: SubmissionStatusFilter,
    ) {
        return this.db.query.poiSubmission.findMany({
            where:
                status === SubmissionStatusFilter.ALL
                    ? undefined
                    : {
                          status:
                              status === SubmissionStatusFilter.APPROVE
                                  ? "approved"
                                  : status === SubmissionStatusFilter.REJECT
                                    ? "rejected"
                                    : "pending",
                      },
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
        return this.db.query.poiSubmission.findFirst({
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

    public async getOwnerRegistations(
        orderBy: "asc" | "desc",
        limit: number,
        offset: number,
        status: SubmissionStatusFilter,
    ) {
        return this.db.query.ownerRegistration.findMany({
            where:
                status === SubmissionStatusFilter.ALL
                    ? undefined
                    : {
                          status:
                              status === SubmissionStatusFilter.APPROVE
                                  ? "approved"
                                  : status === SubmissionStatusFilter.REJECT
                                    ? "rejected"
                                    : "pending",
                      },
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
            const result = await tx
                .update(poiSubmission)
                .set({ status })
                .where(eq(poiSubmission.id, id))
                .returning();

            if (!result.length) {
                throw new NotFoundException(`POI submission with ID ${id} not found`);
            }

            const [sub] = result;

            if (status === "approved") {
                const { poiId } = sub;

                if (!poiId) {
                    throw new NotFoundException("POI submission is not associated with a POI");
                }

                switch (sub.action) {
                    case "activation": {
                        await tx.update(poi).set({ isActive: true }).where(eq(poi.id, poiId));

                        break;
                    }
                    case "update": {
                        const poiResult = await tx.query.poi.findFirst({
                            where: { id: poiId },
                            columns: { images: true },
                        });

                        if (!poiResult) {
                            throw new NotFoundException(`POI with ID ${poiId} not found`);
                        }

                        // Update the images array by adding new images and removing specified images
                        const updatedImages = [...poiResult.images, ...sub.addedImages].filter(
                            image => !sub.removedImages.includes(image),
                        );

                        await tx
                            .update(poi)
                            .set({
                                name: sub.name ?? undefined,
                                description: sub.description ?? undefined,
                                location: sub.location ?? undefined,
                                menuId: sub.menuId ?? undefined,
                                audioPriority: sub.audioPriority ?? undefined,
                                geofenceRadius: sub.geofenceRadius ?? undefined,
                                images: updatedImages,
                            })
                            .where(eq(poi.id, poiId));

                        if (sub.removedImages.length > 0) {
                            await this.assetsService.deleteMany(sub.removedImages);
                        }

                        break;
                    }
                    case "delete": {
                        await tx.delete(poi).where(eq(poi.id, poiId));

                        break;
                    }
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
                await tx.update(user).set({ role: "poiOwner" });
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
        const notification = await this.db
            .insert(ownerNotification)
            .values({ userId: ownerId, submissionId, message, adminNote })
            .returning();

        this.ownerService.emit(`notification:${ownerId}`, notification[0]);
    }
}
