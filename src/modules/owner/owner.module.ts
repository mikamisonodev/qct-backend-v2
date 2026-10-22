import { Module } from "@nestjs/common";

import { MenuModule } from "@/modules/menu/menu.module.js";

import { OwnerController } from "./owner.controller.js";
import { OwnerService } from "./owner.service.js";

@Module({
    imports: [MenuModule],
    controllers: [OwnerController],
    providers: [OwnerService],
})
export class OwnerModule {}
