import { Module } from "@nestjs/common";

import { MenuModule } from "@/modules/_old/menu/menu.module.js";
import { PoiModule } from "@/modules/_old/poi/poi.module.js";

import * as controllers from "./controllers/index.js";
import { OwnerController } from "./owner.controller.js";
import { OwnerService } from "./owner.service.js";

@Module({
    imports: [MenuModule, PoiModule],
    controllers: [OwnerController, ...Object.values(controllers)],
    providers: [OwnerService],
    exports: [OwnerService],
})
export class OwnerModule {}
