import { Inject, Injectable, NotFoundException } from "@nestjs/common";

import { DatabaseProviderKey, SubmissionStatus } from "@/constants.js";
import { OwnerService } from "@/modules/owner/owner.service.js";

@Injectable()
export class PoiSubmissionService {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        private readonly ownerService: OwnerService,
    ) {}

    public async getAllSubmission(
        limit: number,
        offset: number,
        status: SubmissionStatus,
        ownerId?: string,
    ) {
        if (!ownerId) {
            return this.db.poiSubmission.findMany({
                where: { status },
                take: limit,
                skip: offset,
                select: {
                    id: true,
                    status: true,
                    adminNote: true,
                    poi: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    owner: {
                        select: {
                            id: true,
                            name: true,
                            image: true,
                        },
                    },
                },
            });
        } else {
            return this.db.poiSubmission.findMany({
                take: limit,
                skip: offset,
                where: { status, ownerId },
                select: {
                    id: true,
                    status: true,
                    adminNote: true,
                    poi: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            });
        }
    }

    public async getSubmissionById(id: string, ownerId?: string) {
        if (!ownerId) {
            return this.db.poiSubmission.findUnique({
                where: { id },
                select: {
                    id: true,
                    status: true,
                    adminNote: true,
                    poi: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    owner: {
                        select: {
                            id: true,
                            name: true,
                            image: true,
                        },
                    },
                },
            });
        } else {
            return this.db.poiSubmission.findUnique({
                where: { id, ownerId },
                select: {
                    id: true,
                    status: true,
                    adminNote: true,
                    poi: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            });
        }
    }

    public async changeSubmissionStatus(id: string, status: SubmissionStatus, adminNote?: string) {
        const submission = await this.db.poiSubmission.update({
            where: { id },
            data: {
                status,
                adminNote,
            },
            select: {
                ownerId: true,
            },
        });

        if (!submission) {
            throw new NotFoundException();
        }

        return this.ownerService.sendNotification(
            submission.ownerId,
            id,
            `Your submission has been ${status.toLowerCase()}`,
            adminNote,
        );
    }
}
