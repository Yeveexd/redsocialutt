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
import { CurrentUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { CommentsService } from "./comments.service.js";
import { CreateCommentDto, QueryCommentsDto } from "./dto/comment.dto.js";

@Controller("comments")
@UseGuards(JwtAuthGuard)
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Post()
  create(
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.comments.create(dto, user);
  }

  @Get("post/:postId")
  findByPost(
    @Param("postId", ParseUUIDPipe) postId: string,
    @Query() query: QueryCommentsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.comments.findByPost(postId, query, user);
  }

  @Delete(":id")
  remove(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.comments.remove(id, user);
  }
}
