import { Global, Module } from "@nestjs/common";

import { DatabaseProviderKey } from "@/constants.js";

import * as providers from "./providers/index.js";
import * as services from "./services/index.js";

const servicesValue = Object.values(services);
const providersValue = Object.values(providers);

@Global()
@Module({
    providers: [...servicesValue, ...providersValue],
    exports: [...servicesValue, ...providersValue, DatabaseProviderKey],
})
export class CommonModule {}
