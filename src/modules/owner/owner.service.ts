import { Inject, Injectable } from "@nestjs/common";

import { DatabaseProviderKey } from "@/constants.js";
import { ownerRegistration, poiSubmission } from "@/db/schemas/index.js";

type CreateOwnerRegistrationInput = {
    businessName: string;
    businessAddress: string;
    businessPhone: string;
};

@Injectable()
export class OwnerService {
    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {}

    public getPois(ownerId: string) {
        return this.db.query.poi.findMany({
            where: { ownerId },
            columns: {
                id: true,
                name: true,
                images: true,
                location: true,
                createdAt: true,
                activationRequest: true,
                audioStatus: true,
                isActive: true,
                updatedAt: true,
            },
        });
    }

    public getPoiById(ownerId: string, id: string) {
        return this.db.query.poi.findFirst({
            where: { id, ownerId },
            columns: {
                id: true,
                name: true,
                images: true,
                location: true,
                createdAt: true,
                activationRequest: true,
                audioStatus: true,
                isActive: true,
                updatedAt: true,
            },
            with: {
                localizations: {
                    columns: {
                        audioPath: true,
                        description: true,
                        language: true,
                    },
                },
                menu: {
                    columns: {
                        id: true,
                        name: true,
                        image: true,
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

    public async createPoiSubmission(data: typeof poiSubmission.$inferInsert) {
        await this.db.insert(poiSubmission).values(data);
    }
}
