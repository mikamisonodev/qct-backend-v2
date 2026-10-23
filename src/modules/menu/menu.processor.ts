import translates from "@iamtraction/google-translate";
import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Inject, Logger } from "@nestjs/common";
import type { Job } from "bullmq";

import { DatabaseProviderKey } from "@/constants.js";
import { Language } from "@/db/schemas/enum.js";
import { poiMenuLocalization } from "@/db/schemas/index.js";

type DataType = {
    menuId: string;
    description: string;
};

@Processor("menu-translation", { concurrency: 3 })
export class MenuProcessor extends WorkerHost {
    private readonly supportedLanguage = Language.enumValues;

    constructor(@Inject(DatabaseProviderKey) private readonly db: App.Database) {
        super();
    }

    private async translateText(text: string, to: string): Promise<string> {
        if (to === "vi") return text;

        const translated = await translates(text, { to, from: "vi" });
        return translated.text;
    }

    public async process(job: Job<DataType, void, string, number>) {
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

                await job.updateProgress(job.progress + 100 / this.supportedLanguage.length);
            } catch (error) {
                Logger.error("Error while processing audio: ", error);

                throw error;
            }
        }
    }
}
