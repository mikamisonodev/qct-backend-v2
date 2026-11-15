import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter } from "events";

import { DatabaseProviderKey, SubmissionStatus } from "@/constants.js";

import { RegistrationDto } from "./dto/index.js";

@Injectable()
export class OwnerService extends EventEmitter {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {
        super();
    }

    public async getAllRegistration(
        limit: number,
        offset: number,
        status: SubmissionStatus,
        ownerId?: string,
    ) {
        if (!ownerId) {
            return this.db.ownerRegistration.findMany({
                where: { status },
                take: limit,
                skip: offset,
                select: {
                    id: true,
                    status: true,
                    businessAddress: true,
                    businessName: true,
                    businessPhone: true,
                    adminNote: true,
                    createdAt: true,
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
                where: { status, userId: ownerId },
                skip: offset,
                take: limit,
                select: {
                    id: true,
                    status: true,
                    businessAddress: true,
                    businessName: true,
                    businessPhone: true,
                    adminNote: true,
                    createdAt: true,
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
                    status: true,
                    businessAddress: true,
                    businessName: true,
                    businessPhone: true,
                    adminNote: true,
                    createdAt: true,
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
                    status: true,
                    businessAddress: true,
                    businessName: true,
                    businessPhone: true,
                    adminNote: true,
                    createdAt: true,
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
                status: true,
                businessAddress: true,
                businessName: true,
                businessPhone: true,
                adminNote: true,
                createdAt: true,
            },
        });
    }

    public async changeRegistrationStatus(
        id: string,
        status: SubmissionStatus,
        adminNote?: string,
    ) {
        return this.db.transaction(async tx => {
            const registration = await tx.ownerRegistration.update({
                where: { id },
                data: { status, adminNote },
                select: {
                    id: true,
                    status: true,
                    businessAddress: true,
                    businessName: true,
                    businessPhone: true,
                    userId: true,
                    adminNote: true,
                    createdAt: true,
                },
            });

            if (!registration) {
                throw new NotFoundException();
            }

            if (status === SubmissionStatus.Approved) {
                await tx.user.update({
                    where: { id: registration.userId },
                    data: { role: "poiOwner" },
                });
            }

            return registration;
        });
    }

    public async getAllNotification(ownerId: string, limit: number, offset: number) {
        return this.db.ownerNotification.findMany({
            where: { userId: ownerId },
            skip: offset,
            take: limit,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                message: true,
                adminNote: true,
                submissionId: true,
                isRead: true,
                createdAt: true,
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
                message: true,
                adminNote: true,
                submissionId: true,
                isRead: true,
                createdAt: true,
            },
        });

        this.emit(`notification:${ownerId}`, notification);
    }

    public async markNotificationAsRead(ownerId: string, notificationId: string) {
        return this.db.ownerNotification.update({
            where: { id: notificationId, userId: ownerId },
            data: { isRead: true },
            select: {
                id: true,
                message: true,
                adminNote: true,
                submissionId: true,
                isRead: true,
                createdAt: true,
            },
        });
    }

    public async markAllNotificationAsRead(ownerId: string) {
        return this.db.ownerNotification.updateMany({
            where: { userId: ownerId, isRead: false },
            data: { isRead: true },
        });
    }
}
