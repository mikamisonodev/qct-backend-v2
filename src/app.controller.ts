import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";

import { HealthResponseDto } from "@/common/swagger.js";

@Controller()
@ApiTags("System")
export class AppController {
    private readonly startupTimestamp = Date.now();

    @AllowAnonymous()
    @Get("/health")
    @ApiOperation({ summary: "Check API health" })
    @ApiOkResponse({ type: HealthResponseDto })
    public healthCheck() {
        return { status: "ok", uptime: Date.now() - this.startupTimestamp };
    }

    @AllowAnonymous()
    @Get()
    @ApiOperation({ summary: "Welcome to the API" })
    @ApiOkResponse({ description: "Welcome message" })
    public welcome() {
        return { message: "Hello World!" };
    }
}
