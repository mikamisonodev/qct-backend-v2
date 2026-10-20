import { Injectable } from "@nestjs/common";
import { ConfigService as NestConfig, Path, PathValue } from "@nestjs/config";

import type { Config } from "@/config/index.js";

@Injectable()
export class ConfigService {
    constructor(private readonly nestConfig: NestConfig<Config>) {}

    public get<P extends Path<Config>>(path: P): PathValue<Config, P> {
        const value = this.nestConfig.get(path, { infer: true });

        if (value === undefined) {
            throw new Error(`NotFoundConfig: ${path}`);
        }

        return value;
    }
}
