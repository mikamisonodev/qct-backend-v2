import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Job } from "bullmq";

@Processor("audio-processing", { concurrency: 3 })
export class AudioProcessor extends WorkerHost {
    public async process(job: Job) {}
}
