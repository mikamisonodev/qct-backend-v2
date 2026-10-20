import { Controller, Get } from "@nestjs/common";

@Controller()
export class AppController {
    private readonly startupTimestamp = Date.now();

    @Get("/health")
    public healthCheck() {
        return { status: "ok", uptime: Date.now() - this.startupTimestamp };
    }
}
