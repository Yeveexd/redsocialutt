import { Module } from "@nestjs/common";
import { JwtAuthModule } from "../auth/jwt.module.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { SearchController } from "./search.controller.js";
import { SearchService } from "./search.service.js";

@Module({
  imports: [JwtAuthModule],
  controllers: [SearchController],
  providers: [SearchService, JwtAuthGuard],
  exports: [SearchService],
})
export class SearchModule {}
