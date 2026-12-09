import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from "@nestjs/common";
import { IsIn, IsOptional } from "class-validator";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import {
  REACTION_TYPES,
  ReactionsService,
  type ReactionType,
} from "./reactions.service.js";

export class ReactDto {
  @IsOptional()
  @IsIn(REACTION_TYPES)
  tipo?: ReactionType;
}

@Controller("reactions")
@UseGuards(JwtAuthGuard)
export class ReactionsController {
  constructor(private readonly reactions: ReactionsService) {}

  /** PUT /reactions/:postId — da aullido (me gusta). DELETE lo quita. */
  @Put(":postId")
  react(
    @Param("postId", ParseUUIDPipe) postId: string,
    @Body() dto: ReactDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reactions.react(postId, dto.tipo ?? "me_gusta", user);
  }

  @Delete(":postId")
  remove(
    @Param("postId", ParseUUIDPipe) postId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reactions.remove(postId, user);
  }

  @Get(":postId")
  findByPost(
    @Param("postId", ParseUUIDPipe) postId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reactions.findByPost(postId, user);
  }
}
