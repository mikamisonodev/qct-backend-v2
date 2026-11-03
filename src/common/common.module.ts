import { Global, Module } from "@nestjs/common";

import {
    AuthProviderKey,
    CacheProviderKey,
    DatabaseProviderKey,
    DrizzleProviderKey,
} from "@/constants.js";

import * as providers from "./providers/index.js";
import * as services from "./services/index.js";

const servicesValue = Object.values(services);
const providersValue = Object.values(providers);

@Global()
@Module({
    providers: [...servicesValue, ...providersValue],
    exports: [
        ...servicesValue,
        ...providersValue,
        AuthProviderKey,
        DatabaseProviderKey,
        DrizzleProviderKey,
        CacheProviderKey,
    ],
})
export class CommonModule {}
