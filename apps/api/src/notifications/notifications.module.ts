import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { NotificationsController } from "./notifications.controller.js";
import { NotificationsService } from "./notifications.service.js";

@Module({
  imports: [JwtAuthModule],
  controllers: [NotificationsController],
  providers: [NotificationsService, JwtAuthGuard],
  exports: [NotificationsService],
})
export class NotificationsModule {}
