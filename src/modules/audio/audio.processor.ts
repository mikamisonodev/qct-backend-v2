import translates from "@iamtraction/google-translate";
import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Inject, Logger } from "@nestjs/common";
import type { Job } from "bullmq";
import { EdgeTTS } from "edge-tts-universal";

import { AssetsService } from "@/common/index.js";
import { DatabaseProviderKey } from "@/constants.js";
import { Language } from "@/db/schemas/enum.js";
import { poi, poiLocalization } from "@/db/schemas/index.js";

type DataType = {
    poiId: string;
    description: string;
};

@Processor("audio-processing", { concurrency: 3 })
export class AudioProcessor extends WorkerHost {
    private readonly supportedLanguage = Language.enumValues;
    private readonly voices: Record<(typeof Language.enumValues)[number], string> = {
        en: "en-US-JennyNeural",
        vi: "vi-VN-HoaiMyNeural",
        ja: "ja-JP-NanamiNeural",
        ko: "ko-KR-SunHiNeural",
        "zh-CN": "zh-CN-XiaoxiaoNeural",
    };

    constructor(
        @Inject(DatabaseProviderKey) private readonly db: App.Database,
        private readonly assetsService: AssetsService,
    ) {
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

                const tts = new EdgeTTS(translatedText, this.voices[language]);
                const synthesized = await tts.synthesize();

                const audioPath = `poi/${job.data.poiId}/${language}.mp3`;

                await this.assetsService.upload(
                    synthesized.audio.stream(),
                    "audio/mpeg",
                    audioPath,
                );

                await this.db
                    .insert(poiLocalization)
                    .values({
                        description: translatedText,
                        poiId: job.data.poiId,
                        audioPath,
                        language,
                    })
                    .onConflictDoUpdate({
                        target: [poiLocalization.poiId, poiLocalization.language],
                        set: {
                            description: translatedText,
                            audioPath,
                        },
                    });

                await job.updateProgress(job.progress + 100 / this.supportedLanguage.length);
            } catch (error) {
                Logger.error("Error while processing audio: ", error);

                await this.db.update(poi).set({ audioStatus: "failed" });

                throw error;
            }
        }

        await this.db.update(poi).set({ audioStatus: "completed" });
    }
}
