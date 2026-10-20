import { nanoid } from "nanoid";
import type { Params } from "nestjs-pino";
import { multistream } from "pino";
import type { Options, ReqId } from "pino-http";

const config: Options = {
    genReqId: (): ReqId => nanoid(),
    quietReqLogger: true,
    level: "debug",
    transport: {
        target: "pino-pretty",
        options: { sync: true, singleLine: true },
    },
};

export const loggerOptions: Params = {
    pinoHttp: [
        config,
        multistream(
            [
                { level: "debug", stream: process.stdout },
                { level: "error", stream: process.stderr },
                { level: "fatal", stream: process.stderr },
            ],
            { dedupe: true },
        ),
    ],
};
