import translates from "@iamtraction/google-translate";
import { OnWorkerEvent, Processor, WorkerHost } from "@nestjs/bullmq";
import { Inject, Logger } from "@nestjs/common";
import type { Job } from "bullmq";

import { DatabaseProviderKey, Status } from "@/constants.js";
import { LanguageEnum } from "@/db/schemas/index.js";

import { MenuService } from "./menu.service.js";

type DataType = {
    menuId: string;
    ownerId: string;
    description: string;
};

type ProgressType = {
    percent: number;
    doneTranslationLanguage: string;
};

@Processor("menu-translation", { concurrency: 10 })
export class MenuProcessor extends WorkerHost {
    private readonly supportedLanguage = LanguageEnum.enumValues;

    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        private readonly menuService: MenuService,
    ) {
        super();
    }

    private async translateText(text: string, to: string): Promise<string> {
        if (to === "vi") return text;

        const translated = await translates(text, { to, from: "vi" });
        return translated.text;
    }

    public async process(job: Job<DataType, void, string, ProgressType>) {
        let currentProgress = 0;

        await this.db.poiMenu.update({
            where: { id: job.data.menuId },
            data: {
                translateStatus: Status.Processing,
            },
        });

        for (const language of this.supportedLanguage) {
            try {
                const translatedText = await this.translateText(job.data.description, language);

                await this.db.poiMenuLocalization.upsert({
                    where: { menuId: job.data.menuId, language },
                    create: {
                        description: translatedText,
                        menuId: job.data.menuId,
                        language,
                    },
                    update: {
                        description: translatedText,
                    },
                });

                currentProgress += 100 / this.supportedLanguage.length;

                await job.updateProgress({
                    percent: currentProgress,
                    doneTranslationLanguage: language,
                });
            } catch (error) {
                Logger.error("Error while processing translation: ", error);

                await this.db.poiMenu.update({
                    where: { id: job.data.menuId },
                    data: {
                        translateStatus: Status.Failed,
                    },
                });

                throw error;
            }
        }

        await this.db.poiMenu.update({
            where: { id: job.data.menuId },
            data: {
                translateStatus: Status.Completed,
            },
        });
    }

    @OnWorkerEvent("active")
    public onActive(job: Job<DataType, void, string, ProgressType>) {
        this.menuService.emit(`task:${job.data.ownerId}:active`, {
            type: "active",
            menuId: job.data.menuId,
        });
    }

    @OnWorkerEvent("progress")
    public onProgress(job: Job<DataType, void, string, ProgressType>) {
        this.menuService.emit(`task:${job.data.ownerId}:progress`, {
            type: "progress",
            menuId: job.data.menuId,
            progress: job.progress.percent,
            doneTranslationLanguage: job.progress.doneTranslationLanguage,
        });
    }

    @OnWorkerEvent("completed")
    public onCompleted(job: Job<DataType, void, string, ProgressType>) {
        this.menuService.emit(`task:${job.data.ownerId}:completed`, {
            type: "completed",
            menuId: job.data.menuId,
        });
    }

    @OnWorkerEvent("failed")
    public onFailed(job: Job<DataType, void, string, ProgressType>) {
        this.menuService.emit(`task:${job.data.ownerId}:failed`, {
            type: "failed",
            menuId: job.data.menuId,
        });
    }
}
