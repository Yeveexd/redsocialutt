import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { MessagesModule } from "../messages/messages.module.js";
import { StorageModule } from "../storage/storage.module.js";
import { ChatsController } from "./chats.controller.js";
import { ChatsGateway } from "./chats.gateway.js";
import { ChatsService } from "./chats.service.js";

@Module({
  imports: [JwtAuthModule, MessagesModule, StorageModule],
  controllers: [ChatsController],
  providers: [ChatsService, ChatsGateway, JwtAuthGuard],
  exports: [ChatsService, ChatsGateway],
})
export class ChatsModule {}
