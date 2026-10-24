import translates from "@iamtraction/google-translate";
import { OnWorkerEvent, Processor, WorkerHost } from "@nestjs/bullmq";
import { Inject, Logger } from "@nestjs/common";
import type { Job } from "bullmq";
import { EdgeTTS } from "edge-tts-universal";

import { AssetsService } from "@/common/index.js";
import { DatabaseProviderKey } from "@/constants.js";
import { Language } from "@/db/schemas/enum.js";
import { poi, poiLocalization } from "@/db/schemas/index.js";
import { PoiService } from "@/modules/poi/poi.service.js";

type DataType = {
    poiId: string;
    ownerId: string;
    description: string;
};

type ProgressType = {
    poiId: string;
    ownerId: string;
    progress: number;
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
        private readonly poiService: PoiService,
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

                currentProgress += 100 / this.supportedLanguage.length;

                await job.updateProgress({
                    poiId: job.data.poiId,
                    ownerId: job.data.ownerId,
                    progress: currentProgress,
                });
            } catch (error) {
                Logger.error("Error while processing audio: ", error);

                await this.db.update(poi).set({ audioStatus: "failed" });

                throw error;
            }
        }

        await this.db.update(poi).set({ audioStatus: "completed" });
    }

    @OnWorkerEvent("progress")
    public onProgress(job: Job<DataType, void, string, ProgressType>) {
        this.poiService.emit(`task:${job.data.ownerId}:progress`, {
            type: "progress",
            poiId: job.data.poiId,
            progress: job.progress,
        });
    }

    @OnWorkerEvent("completed")
    public onCompleted(job: Job<DataType, void, string, ProgressType>) {
        this.poiService.emit(`task:${job.data.ownerId}:completed`, {
            type: "completed",
            poiId: job.data.poiId,
        });
    }

    @OnWorkerEvent("failed")
    public onFailed(job: Job<DataType, void, string, ProgressType>) {
        this.poiService.emit(`task:${job.data.ownerId}:failed`, {
            type: "failed",
            poiId: job.data.poiId,
        });
    }
}
