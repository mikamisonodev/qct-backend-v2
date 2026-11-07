import { Inject, Injectable } from "@nestjs/common";
import { createHash } from "crypto";

import { AssetsService } from "@/common/index.js";
import { DatabaseProviderKey } from "@/constants.js";

@Injectable()
export class UserService {
    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        private readonly assetsService: AssetsService,
    ) {}

    public async updateCurrentUserAvatar(
        userId: string,
        avatar: Express.Multer.File,
        oldAvatar?: string | null,
    ) {
        const hash = createHash("sha256").update(avatar.buffer).digest("hex");

        if (oldAvatar) {
            await this.assetsService.delete(`user/${userId}/avatar/${oldAvatar}`);
        }

        if (hash !== oldAvatar) {
            await this.assetsService.upload(
                avatar.buffer,
                avatar.mimetype,
                `user/${userId}/avatar/${hash}`,
            );
        }

        return this.db.user.update({
            where: { id: userId },
            data: { image: hash },
            select: { image: true },
        });
    }

    public async deleteCurrentUserAvatar(userId: string, oldAvatar: string) {
        await this.assetsService.delete(`user/${userId}/avatar/${oldAvatar}`);
    }
}
