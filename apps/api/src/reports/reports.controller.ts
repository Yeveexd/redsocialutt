import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { Roles } from "../auth/roles.decorator.js";
import { RolesGuard } from "../auth/roles.guard.js";
import {
  CreateReportDto,
  QueryReportsDto,
  UpdateReportStatusDto,
} from "./dto/report.dto.js";
import { ReportsService } from "./reports.service.js";

@Controller("reports")
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Post()
  create(
    @Body() dto: CreateReportDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reports.create(dto, user);
  }

  @Get()
  @Roles("administrador")
  findAll(@Query() query: QueryReportsDto) {
    return this.reports.findAll(query);
  }

  @Get("stats")
  @Roles("administrador")
  stats() {
    return this.reports.stats();
  }

  @Patch(":id")
  @Roles("administrador")
  updateStatus(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateReportStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reports.updateStatus(id, dto, user);
  }
}
