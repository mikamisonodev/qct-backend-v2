import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { Queue } from "bullmq";

@Injectable()
export class AudioService {
    constructor(@InjectQueue("audio-processing") private readonly queue: Queue) {}

    public async processAudio(poiId: string, ownerId: string, description: string) {
        await this.queue.add("process-audio", { poiId, ownerId, description });
    }
}
