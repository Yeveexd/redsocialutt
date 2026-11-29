import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose';

@Injectable()
export class MicrosoftTokenService {
  private readonly clientId: string;
  private readonly uttTenantId: string;
  private readonly jwks = createRemoteJWKSet(
    new URL('https://login.microsoftonline.com/common/discovery/v2.0/keys'),
  );

  constructor(config: ConfigService) {
    this.clientId = config.getOrThrow('AZURE_CLIENT_ID');
    this.uttTenantId = config.getOrThrow('UTT_TENANT_ID');
  }

  async verify(idToken: string): Promise<JWTPayload> {
    try {
      const { payload } = await jwtVerify(idToken, this.jwks, {
        issuer: `https://login.microsoftonline.com/${this.uttTenantId}/v2.0`,
        audience: this.clientId,
      });
      if (payload['tid'] !== this.uttTenantId) throw new Error('tenant');
      return payload;
    } catch {
      throw new UnauthorizedException('Token inválido, expirado o de otra organización');
    }
  }
}