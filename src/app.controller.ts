import { Controller, Get } from "@nestjs/common";
import { AllowAnonymous, Session, type UserSession } from "@thallesp/nestjs-better-auth";

@Controller()
export class AppController {
    private readonly startupTimestamp = Date.now();

    @AllowAnonymous()
    @Get("/health")
    public healthCheck() {
        return { status: "ok", uptime: Date.now() - this.startupTimestamp };
    }

    @Get("user/@me")
    public getCurrentUser(@Session() session: UserSession<App.AuthProviderValue>) {
        return session.user;
    }
}
