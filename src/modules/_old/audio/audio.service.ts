import { InjectQueue } from "@nestjs/bullmq";
import { Injectable, Logger } from "@nestjs/common";
import { Queue } from "bullmq";

@Injectable()
export class AudioService {
    constructor(@InjectQueue("audio-processing") private readonly queue: Queue) {}
    private readonly logger = new Logger();

    public async processAudio(poiId: string, ownerId: string, description: string) {
        this.logger.log(`Adding audio processing job for POI ID: ${poiId}, Owner ID: ${ownerId}`);
        await this.queue.add("process-audio", { poiId, ownerId, description });
    }
}
