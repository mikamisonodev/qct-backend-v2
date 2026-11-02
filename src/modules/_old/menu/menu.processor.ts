import translates from "@iamtraction/google-translate";
import { OnWorkerEvent, Processor, WorkerHost } from "@nestjs/bullmq";
import { Inject, Logger } from "@nestjs/common";
import type { Job } from "bullmq";

import { DatabaseProviderKey } from "@/constants.js";
import { Language } from "@/db/schemas/enum.js";
import { poiMenuLocalization } from "@/db/schemas/index.js";

import { MenuService } from "./menu.service.js";

type DataType = {
    menuId: string;
    ownerId: string;
    description: string;
};

type ProgressType = {
    menuId: string;
    ownerId: string;
    progress: number;
};

@Processor("menu-translation", { concurrency: 3 })
export class MenuProcessor extends WorkerHost {
    private readonly supportedLanguage = Language.enumValues;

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

        for (const language of this.supportedLanguage) {
            try {
                const translatedText = await this.translateText(job.data.description, language);

                await this.db
                    .insert(poiMenuLocalization)
                    .values({
                        description: translatedText,
                        menuId: job.data.menuId,
                        language,
                    })
                    .onConflictDoUpdate({
                        target: [poiMenuLocalization.menuId, poiMenuLocalization.language],
                        set: {
                            description: translatedText,
                        },
                    });

                currentProgress += 100 / this.supportedLanguage.length;

                await job.updateProgress({
                    menuId: job.data.menuId,
                    ownerId: job.data.ownerId,
                    progress: currentProgress,
                });
            } catch (error) {
                Logger.error("Error while processing audio: ", error);

                throw error;
            }
        }
    }

    @OnWorkerEvent("progress")
    public onProgress(job: Job<DataType, void, string, ProgressType>) {
        this.menuService.emit(`task:${job.data.ownerId}:progress`, {
            type: "progress",
            menuId: job.data.menuId,
            progress: job.progress,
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
