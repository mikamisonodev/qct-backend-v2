import { Module } from "@nestjs/common";

import { PoiModule } from "@/modules/poi/poi.module.js";

import { OwnerController } from "./owner.controller.js";
import { OwnerService } from "./owner.service.js";

@Module({
    imports: [PoiModule],
    controllers: [OwnerController],
    providers: [OwnerService],
})
export class OwnerModule {}
