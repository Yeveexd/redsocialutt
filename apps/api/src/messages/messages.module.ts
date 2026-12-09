import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { StorageModule } from "../storage/storage.module.js";
import { MessagesController } from "./messages.controller.js";
import { MessagesService } from "./messages.service.js";

@Module({
  imports: [JwtAuthModule, StorageModule],
  controllers: [MessagesController],
  providers: [MessagesService, JwtAuthGuard],
  exports: [MessagesService],
})
export class MessagesModule {}
