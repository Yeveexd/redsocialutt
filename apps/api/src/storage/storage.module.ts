import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { StorageService } from "./storage.services.js";
import { StorageController } from "./storage.controller.js";

@Module({
  imports: [JwtAuthModule],
  providers: [StorageService, JwtAuthGuard],
  controllers: [StorageController],
  exports: [StorageService],
})
export class StorageModule {}
