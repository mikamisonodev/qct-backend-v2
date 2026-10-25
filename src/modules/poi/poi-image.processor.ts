import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Injectable, Logger } from "@nestjs/common";
import type { Job } from "bullmq";

import { AssetsService } from "@/common/index.js";

type PoiImageUpload = {
    key: string;
    contentType: string;
    data: string;
};

type PoiImageUploadJob = {
    poiId: string;
    image: PoiImageUpload;
};

@Injectable()
@Processor("poi-image-upload", { concurrency: 3 })
export class PoiImageProcessor extends WorkerHost {
    constructor(private readonly assetsService: AssetsService) {
        super();
    }

    public async process(job: Job<PoiImageUploadJob>) {
        try {
            await this.assetsService.upload(
                Buffer.from(job.data.image.data, "base64"),
                job.data.image.contentType,
                job.data.image.key,
            );
        } catch (error) {
            Logger.error(`Failed to upload images for POI ${job.data.poiId}`, error);
            throw error;
        }
    }
}
