import translates from "@iamtraction/google-translate";
import { OnWorkerEvent, Processor, WorkerHost } from "@nestjs/bullmq";
import { Inject, Logger } from "@nestjs/common";
import type { Job } from "bullmq";
import { EdgeTTS } from "node-edge-tts";

import { AssetsService } from "@/common/index.js";
import { DatabaseProviderKey, Language, Status } from "@/constants.js";
import { LanguageEnum } from "@/db/schemas/index.js";

import { PoiService } from "./poi.service.js";

type DataType = {
    poiId: string;
    ownerId: string;
    description: string;
};

type ProgressType = {
    percent: number;
    doneTranslationLanguage: string;
};

type LanguageCode = (typeof LanguageEnum.enumValues)[number];

@Processor("poi-translation", { concurrency: 10 })
export class PoiProcessor extends WorkerHost {
    private readonly supportedLanguage = LanguageEnum.enumValues;
    private readonly voices: Record<(typeof LanguageEnum.enumValues)[number], string> = {
        [Language.English]: "en-US-JennyNeural",
        [Language.Vietnamese]: "vi-VN-HoaiMyNeural",
        [Language.Japanese]: "ja-JP-NanamiNeural",
        [Language.Korean]: "ko-KR-SunHiNeural",
        [Language.Chinese]: "zh-CN-XiaoxiaoNeural",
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

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Edge TTS hay trả về 429 khi bị gọi dồn dập, nên thử lại với thời gian chờ tăng dần.
    private async synthesize(text: string, language: LanguageCode): Promise<Buffer> {
        const maxAttempts = 5;

        for (let attempt = 1; ; attempt++) {
            try {
                const tts = new EdgeTTS({
                    voice: this.voices[language],
                    saveSubtitles: false,
                    lang: language,
                });

                const chunks: Buffer[] = [];
                for await (const chunk of tts.streamAudio(text)) {
                    if (Buffer.isBuffer(chunk)) {
                        chunks.push(chunk);
                    }
                }

                return Buffer.concat(chunks);
            } catch (error) {
                if (attempt >= maxAttempts) throw error;

                Logger.warn(
                    `TTS ${language} failed (attempt ${attempt}/${maxAttempts}), retrying...`,
                );

                await this.sleep(attempt * 5000);
            }
        }
    }

    public async process(job: Job<DataType, void, string, ProgressType>) {
        let currentProgress = 0;

        for (const language of this.supportedLanguage) {
            try {
                const translatedText = await this.translateText(job.data.description, language);

                const audio = await this.synthesize(translatedText, language);

                const audioPath = `poi/${job.data.poiId}/${language}.mp3`;
                await this.assetsService.upload(audio, "audio/mpeg", audioPath);

                await this.db.poiLocalization.upsert({
                    where: { poiId: job.data.poiId, language },
                    create: {
                        description: translatedText,
                        poiId: job.data.poiId,
                        audioPath,
                        language,
                    },
                    update: {
                        description: translatedText,
                        audioPath,
                    },
                });

                currentProgress += 100 / this.supportedLanguage.length;

                await job.updateProgress({
                    percent: currentProgress,
                    doneTranslationLanguage: language,
                });
            } catch (error) {
                Logger.error("Error while processing translation: ", error);

                await this.db.poi.update({
                    where: { id: job.data.poiId },
                    data: {
                        audioStatus: Status.Failed,
                    },
                });

                throw error;
            }
        }

        await this.db.poi.update({
            where: { id: job.data.poiId },
            data: {
                audioStatus: Status.Completed,
            },
        });
    }

    @OnWorkerEvent("active")
    public onActive(job: Job<DataType, void, string, ProgressType>) {
        this.poiService.emit(`task:${job.data.ownerId}:active`, {
            type: "active",
            poiId: job.data.poiId,
        });
    }

    @OnWorkerEvent("progress")
    public onProgress(job: Job<DataType, void, string, ProgressType>) {
        this.poiService.emit(`task:${job.data.ownerId}:progress`, {
            type: "progress",
            poiId: job.data.poiId,
            progress: job.progress.percent,
            doneTranslationLanguage: job.progress.doneTranslationLanguage,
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
