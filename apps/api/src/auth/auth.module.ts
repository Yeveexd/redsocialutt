import { Module } from '@nestjs/common';
import { JwtAuthModule } from './jwt.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { MicrosoftTokenService } from './microsoft-token.service.js';
import { InstitutionalEmailGuard } from './institutional-email.guard.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

@Module({
  imports: [JwtAuthModule],
  controllers: [AuthController],
  providers: [AuthService, MicrosoftTokenService, InstitutionalEmailGuard, JwtAuthGuard],
  exports: [AuthService, JwtAuthModule],
})
export class AuthModule {}