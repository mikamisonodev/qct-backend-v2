import { Inject, Injectable } from "@nestjs/common";
import { EventEmitter } from "events";

import { DatabaseProviderKey, SubmissionStatus } from "@/constants.js";

import { RegistrationDto } from "./dto/index.js";

@Injectable()
export class OwnerService extends EventEmitter {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {
        super();
    }

    public async getAllRegistration(limit: number, offset: number, ownerId?: string) {
        if (!ownerId) {
            return this.db.ownerRegistration.findMany({
                take: limit,
                skip: offset,
                select: {
                    id: true,
                    userId: true,
                    createdAt: true,
                    status: true,
                    businessAddress: true,
                    businessName: true,
                    businessPhone: true,
                    adminNote: true,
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
            return this.db.ownerRegistration.findMany({
                where: { userId: ownerId },
                skip: offset,
                take: limit,
                select: {
                    id: true,
                    userId: true,
                    createdAt: true,
                    status: true,
                    businessAddress: true,
                    businessName: true,
                    businessPhone: true,
                    adminNote: true,
                },
            });
        }
    }

    public getRegistrationById(id: string, ownerId?: string) {
        if (!ownerId) {
            return this.db.ownerRegistration.findFirst({
                where: { id },
                select: {
                    id: true,
                    createdAt: true,
                    status: true,
                    businessAddress: true,
                    businessName: true,
                    businessPhone: true,
                    adminNote: true,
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
            return this.db.ownerRegistration.findFirst({
                where: { id, userId: ownerId },
                select: {
                    id: true,
                    createdAt: true,
                    status: true,
                    businessAddress: true,
                    businessName: true,
                    businessPhone: true,
                    adminNote: true,
                },
            });
        }
    }

    public async createRegistration(userId: string, data: RegistrationDto) {
        return this.db.ownerRegistration.create({
            data: {
                userId,
                businessName: data.businessName,
                businessAddress: data.businessAddress,
                businessPhone: data.businessPhone,
            },
            select: {
                id: true,
                createdAt: true,
                status: true,
                businessAddress: true,
                businessName: true,
                businessPhone: true,
                adminNote: true,
            },
        });
    }

    public async changeRegistrationStatus(
        id: string,
        status: SubmissionStatus,
        adminNote?: string,
    ) {
        return this.db.ownerRegistration.update({
            where: { id },
            data: { status, adminNote },
            select: {
                id: true,
                createdAt: true,
                status: true,
                businessAddress: true,
                businessName: true,
                businessPhone: true,
                adminNote: true,
            },
        });
    }

    public async getAllNotification(ownerId: string, limit: number, offset: number) {
        return this.db.ownerNotification.findMany({
            where: { userId: ownerId },
            skip: offset,
            take: limit,
            select: {
                id: true,
                createdAt: true,
                message: true,
                adminNote: true,
                submissionId: true,
                isRead: true,
            },
        });
    }

    public async sendNotification(
        ownerId: string,
        submissionId: string,
        message: string,
        adminNote?: string,
    ) {
        const notification = await this.db.ownerNotification.create({
            data: {
                userId: ownerId,
                submissionId,
                adminNote,
                message,
            },
            select: {
                id: true,
                createdAt: true,
                message: true,
                adminNote: true,
                submissionId: true,
                isRead: true,
            },
        });

        this.emit(`notification:${ownerId}`, notification);
    }
}
