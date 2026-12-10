import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { StorageModule } from "../storage/storage.module.js";
import { ReportsController } from "./reports.controller.js";
import { ReportsService } from "./reports.service.js";

@Module({
  imports: [JwtAuthModule, StorageModule],
  controllers: [ReportsController],
  providers: [ReportsService, JwtAuthGuard, RolesGuard],
  exports: [ReportsService],
})
export class ReportsModule {}
