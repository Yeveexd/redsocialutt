import { Module } from '@nestjs/common';
import { JwtAuthModule } from '../auth/jwt.module.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ProfilesController } from './profiles.controller.js';
import { ProfilesService } from './profiles.service.js';

@Module({
  imports: [JwtAuthModule],
  controllers: [ProfilesController],
  providers: [ProfilesService, JwtAuthGuard]
})
export class ProfilesModule {}
