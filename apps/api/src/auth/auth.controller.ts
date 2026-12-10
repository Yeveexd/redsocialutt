import { Controller, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { InstitutionalEmailGuard } from './institutional-email.guard.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { CurrentUser } from './current-user.decorator.js';
import type { AuthenticatedUser } from './authenticated-user.js';
import { revokeToken } from './token-revocation.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('microsoft')
  @UseGuards(InstitutionalEmailGuard)
  login(@Req() req: any) {
    return this.auth.loginWithMicrosoft(req.microsoftUser);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  logout(@CurrentUser() user: AuthenticatedUser) {
    revokeToken(user.jti, user.exp);
    return { message: 'Sesión cerrada' };
  }
}
