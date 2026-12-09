import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { IsUUID } from "class-validator";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import type { AuthenticatedUser } from "../auth/authenticated-user.js";
import { FriendshipsService } from "./friendships.service.js";

export class SendFriendRequestDto {
  @IsUUID()
  usuario_id: string;
}

@Controller("friendships")
@UseGuards(JwtAuthGuard)
export class FriendshipsController {
  constructor(private readonly friendships: FriendshipsService) {}

  /** Mis amigos */
  @Get()
  myFriends(@CurrentUser() user: AuthenticatedUser) {
    return this.friendships.friends(user.id);
  }

  /** Solicitudes pendientes recibidas */
  @Get("solicitudes")
  received(@CurrentUser() user: AuthenticatedUser) {
    return this.friendships.received(user);
  }

  /** Solicitudes pendientes enviadas */
  @Get("solicitudes/enviadas")
  sent(@CurrentUser() user: AuthenticatedUser) {
    return this.friendships.sent(user);
  }

  /** Relación entre el usuario actual y otro */
  @Get("estado/:userId")
  status(
    @Param("userId", ParseUUIDPipe) userId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.friendships.status(userId, user);
  }

  /** Amigos de cualquier usuario */
  @Get("usuario/:userId")
  friendsOf(@Param("userId", ParseUUIDPipe) userId: string) {
    return this.friendships.friends(userId);
  }

  @Post()
  send(
    @Body() dto: SendFriendRequestDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.friendships.send(dto.usuario_id, user);
  }

  @Patch(":id/aceptar")
  accept(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.friendships.accept(id, user);
  }

  @Patch(":id/rechazar")
  reject(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.friendships.reject(id, user);
  }

  /** Cancelar solicitud enviada o eliminar amistad */
  @Delete(":id")
  remove(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.friendships.remove(id, user);
  }
}
