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
import { CreateSanctionDto, QueryUsersAdminDto } from "./dto/sanction.dto.js";
import { SanctionsService } from "./sanctions.service.js";

@Controller("sanctions")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("administrador")
export class SanctionsController {
  constructor(private readonly sanctions: SanctionsService) {}

  @Get("users")
  listUsers(@Query() query: QueryUsersAdminDto) {
    return this.sanctions.listUsers(query);
  }

  @Post()
  create(
    @Body() dto: CreateSanctionDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.sanctions.create(dto, user);
  }

  @Patch("users/:id/activar")
  reactivateUser(@Param("id", ParseUUIDPipe) id: string) {
    return this.sanctions.reactivateUser(id);
  }
}
