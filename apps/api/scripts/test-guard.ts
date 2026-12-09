import { ForbiddenException } from '@nestjs/common';
import { InstitutionalEmailGuard } from '../src/auth/institutional-email.guard.js';

function probar(email: string) {
  const req: any = { body: { idToken: 'x' } };
  const ctx: any = { switchToHttp: () => ({ getRequest: () => req }) };
  const microsoft: any = { verify: async () => ({ preferred_username: email, oid: '1' }) };
  const config: any = { getOrThrow: () => 'uttcampus.edu.mx' };
  return new InstitutionalEmailGuard(microsoft, config).canActivate(ctx);
}

async function main() {
  const casos: [string, boolean][] = [
    ['24170142@uttcampus.edu.mx', true],
    ['alguien@gmail.com', false],
    ['alguien@utt.edu.mx', false],
    ['x@uttcampus.edu.mx.hacker.com', false],
  ];

  for (const [email, debePasar] of casos) {
    try {
      await probar(email);
      console.log(debePasar ? 'OK  ' : 'FALLO', 'pasó:', email);
    } catch (e) {
      const es403 = e instanceof ForbiddenException;
      console.log(!debePasar && es403 ? 'OK  ' : 'FALLO', 'rechazado:', email);
    }
  }
}
main();