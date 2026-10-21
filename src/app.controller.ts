import { Controller, Get } from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";

@Controller()
export class AppController {
    private readonly startupTimestamp = Date.now();

    @AllowAnonymous()
    @Get("/health")
    public healthCheck() {
        return { status: "ok", uptime: Date.now() - this.startupTimestamp };
    }
}
