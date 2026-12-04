import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AnnouncementsService } from "./announcements.service.js";
import {
  CreateAnnouncementDto,
  QueryAnnouncementsDto,
} from "./dto/announcement.dto.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { Roles } from "../auth/roles.decorator.js";
import { CurrentUser } from "../auth/current-user.decorator.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";

@Controller("announcements")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnnouncementsController {
  constructor(private readonly announcements: AnnouncementsService) {}

  @Post()
  @Roles("administrador", "docente")
  create(
    @Body() dto: CreateAnnouncementDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.announcements.create(dto, user);
  }

  @Get()
  findAll(
    @Query() query: QueryAnnouncementsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.announcements.findAll(query, user);
  }

  @Get(":id")
  findOne(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.announcements.findOne(id, user);
  }

  @Delete(":id")
  @Roles("administrador", "docente", "estudiante")
  remove(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.announcements.remove(id, user);
  }
}