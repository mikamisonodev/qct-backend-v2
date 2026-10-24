import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { eq } from "drizzle-orm";

import { DatabaseProviderKey } from "@/constants.js";
import { ownerNotification, ownerRegistration, poiSubmission } from "@/db/schemas/index.js";

@Injectable()
export class AdminService {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {}

    public async getPoiSubmissions(orderBy: "asc" | "desc", limit: number, offset: number) {
        return this.db.query.poiSubmission.findMany({
            orderBy: { createdAt: orderBy },
            limit,
            offset,
        });
    }

    public async getOwnerRegistation(orderBy: "asc" | "desc", limit: number, offset: number) {
        return this.db.query.ownerRegistration.findMany({
            orderBy: { createdAt: orderBy },
            limit,
            offset,
        });
    }

    public async updatePoiSubmissionStatus(
        id: string,
        status: "approved" | "rejected",
        adminNote?: string,
    ) {
        const result = await this.db
            .update(poiSubmission)
            .set({ status })
            .where(eq(poiSubmission.id, id))
            .returning({
                id: poiSubmission.id,
                ownerId: poiSubmission.ownerId,
            });

        if (!result.length) {
            throw new NotFoundException(`POI submission with ID ${id} not found`);
        }

        const [submission] = result;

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
        const result = await this.db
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

        const [submission] = result;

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
