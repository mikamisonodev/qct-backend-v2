import { Controller } from "@nestjs/common";

import { PoiService } from "./poi.service.js";

@Controller("poi")
export class PoiController {
    constructor(private readonly poiService: PoiService) {}
}
