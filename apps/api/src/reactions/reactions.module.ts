import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { NotificationsModule } from "../notifications/notifications.module.js";
import { ReactionsController } from "./reactions.controller.js";
import { ReactionsService } from "./reactions.service.js";

@Module({
  imports: [JwtAuthModule, NotificationsModule],
  controllers: [ReactionsController],
  providers: [ReactionsService, JwtAuthGuard],
})
export class ReactionsModule {}
