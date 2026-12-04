import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { SearchUsersDto } from "./dto/search.dto.js";
import { SearchService } from "./search.service.js";

@Controller("search")
@UseGuards(JwtAuthGuard)
export class SearchController {
  constructor(private readonly search: SearchService) {}

  @Get("usuarios")
  searchUsers(
    @Query() query: SearchUsersDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.search.searchUsers(query, user);
  }
}
