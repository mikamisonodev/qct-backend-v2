import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";

@ApiTags("Health")
@Controller()
export class AppController {
    private readonly startupTimestamp = Date.now();

    @AllowAnonymous()
    @Get("/health")
    @ApiOperation({
        summary: "Health Check",
        description: "Kiểm tra trạng thái hoạt động của server và thời gian uptime.",
    })
    @ApiOkResponse({
        description: "Server đang hoạt động bình thường",
        schema: {
            type: "object",
            properties: {
                status: { type: "string", example: "ok" },
                uptime: {
                    type: "number",
                    example: 123456,
                    description: "Thời gian uptime tính bằng milliseconds",
                },
            },
        },
    })
    public healthCheck() {
        return { status: "ok", uptime: Date.now() - this.startupTimestamp };
    }
}
