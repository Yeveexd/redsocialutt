import { Controller, Get } from "@nestjs/common";
import { CareersService } from "./careers.service.js";

@Controller("careers")
export class CareersController {
  constructor(private readonly careers: CareersService) {}

  @Get()
  findAll() {
    return this.careers.findAll();
  }
}
