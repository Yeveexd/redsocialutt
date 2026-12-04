import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { ChatsService } from "./chats.service.js";
import {
  AddChatMemberDto,
  CreateGroupChatDto,
  CreatePrivateChatDto,
  QueryChatsDto,
  UpdateChatMemberDto,
  UpdateChatPreferencesDto,
} from "./dto/chat.dto.js";

@Controller("chats")
@UseGuards(JwtAuthGuard)
export class ChatsController {
  constructor(private readonly chats: ChatsService) {}

  @Post("privado")
  createPrivate(
    @Body() dto: CreatePrivateChatDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chats.createPrivate(dto, user);
  }

  @Post("grupal")
  createGroup(
    @Body() dto: CreateGroupChatDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chats.createGroup(dto, user);
  }

  @Get()
  findAll(
    @Query() query: QueryChatsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chats.findAll(query, user);
  }

  @Get(":id")
  findOne(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chats.findOne(id, user);
  }

  @Post(":id/miembros")
  addMember(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: AddChatMemberDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chats.addMember(id, dto, user);
  }

  @Patch(":id/miembros/:usuarioId")
  updateMemberRole(
    @Param("id", ParseUUIDPipe) id: string,
    @Param("usuarioId") usuarioId: string,
    @Body() dto: UpdateChatMemberDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chats.updateMemberRole(id, usuarioId, dto, user);
  }

  @Delete(":id/miembros/:usuarioId")
  removeMember(
    @Param("id", ParseUUIDPipe) id: string,
    @Param("usuarioId") usuarioId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chats.removeMember(id, usuarioId, user);
  }

  @Patch(":id/preferencias")
  updatePreferences(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateChatPreferencesDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chats.updatePreferences(id, dto, user);
  }
}
