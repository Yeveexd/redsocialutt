import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { AnnouncementsController } from "./announcements.controller.js";
import { AnnouncementsGateway } from "./announcements.gateway.js";
import { AnnouncementsService } from "./announcements.service.js";

@Module({
  imports: [JwtAuthModule],
  controllers: [AnnouncementsController],
  providers: [
    AnnouncementsService,
    AnnouncementsGateway,
    JwtAuthGuard,
    RolesGuard,
  ],
  exports: [AnnouncementsService, AnnouncementsGateway],
})
export class AnnouncementsModule {}