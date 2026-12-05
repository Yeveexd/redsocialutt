import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { NotificationsModule } from "../notifications/notifications.module.js";
import { FriendshipsController } from "./friendships.controller.js";
import { FriendshipsService } from "./friendships.service.js";

@Module({
  imports: [JwtAuthModule, NotificationsModule],
  controllers: [FriendshipsController],
  providers: [FriendshipsService, JwtAuthGuard],
})
export class FriendshipsModule {}
