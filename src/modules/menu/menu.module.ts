import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";

import { MenuController } from "./menu.controller.js";
import { MenuProcessor } from "./menu.processor.js";
import { MenuService } from "./menu.service.js";

@Module({
    imports: [BullModule.registerQueue({ name: "menu-translation" })],
    controllers: [MenuController],
    providers: [MenuService, MenuProcessor],
    exports: [MenuService],
})
export class MenuModule {}
