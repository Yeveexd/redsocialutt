import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MicrosoftTokenService } from './microsoft-token.service.js';

@Injectable()
export class InstitutionalEmailGuard implements CanActivate {
  private readonly domain: string;

  constructor(
    private readonly microsoft: MicrosoftTokenService,
    config: ConfigService,
  ) {
    this.domain = config.getOrThrow<string>('ALLOWED_EMAIL_DOMAIN').toLowerCase();
  }

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const idToken: string | undefined = req.body?.idToken;
    if (!idToken) throw new UnauthorizedException('Falta el idToken');

    const claims = await this.microsoft.verify(idToken); 

    const email = String(
      claims['email'] ?? claims['preferred_username'] ?? claims['upn'] ?? '',
    )
      .trim()
      .toLowerCase();

    if (!email.endsWith(`@${this.domain}`)) {
      throw new ForbiddenException(
        `Solo se permiten cuentas institucionales @${this.domain}`,
      );
    }

    req.microsoftUser = {
      email,
      oid: claims['oid'] as string,
      name: (claims['name'] as string) ?? email,
    };
    return true;
  }
}