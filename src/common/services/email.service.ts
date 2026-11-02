import { Injectable } from "@nestjs/common";
import { Resend } from "resend";

import { ConfigService } from "./config.service.js";

@Injectable()
export class EmailService extends Resend {
    constructor(private readonly configService: ConfigService) {
        super(configService.get("email.resendApiKey"));
    }

    public async sendResetPasswordEmail(to: string, url: string) {
        return this.emails.send({
            to,
            subject: "Reset Password",
            from: this.configService.get("email.from"),
            text: `Click the link to reset your password: ${url}`,
        });
    }
}
