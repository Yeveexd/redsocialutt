import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { SanctionsController } from "./sanctions.controller.js";
import { SanctionsService } from "./sanctions.service.js";

@Module({
  imports: [JwtAuthModule],
  controllers: [SanctionsController],
  providers: [SanctionsService, JwtAuthGuard, RolesGuard],
  exports: [SanctionsService],
})
export class SanctionsModule {}
