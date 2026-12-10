import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters-long';
process.env.AZURE_CLIENT_ID = 'test-client-id';
process.env.UTT_TENANT_ID = 'test-tenant-id';
process.env.ALLOWED_EMAIL_DOMAIN = 'utt.edu.mx';

const prismaStub = {
  $connect: async () => undefined,
  $disconnect: async () => undefined,
};

describe('App (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaStub)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('rejects GET /posts without a token', () => {
    return request(app.getHttpServer()).get('/posts').expect(401);
  });

  it('rejects GET /user without a token', () => {
    return request(app.getHttpServer()).get('/user').expect(401);
  });

  it('rejects GET /profiles/:id without a token', () => {
    return request(app.getHttpServer())
      .get('/profiles/00000000-0000-0000-0000-000000000000')
      .expect(401);
  });

  it('rejects POST /profiles without a token', () => {
    return request(app.getHttpServer())
      .post('/profiles')
      .send({ matricula: '24330014' })
      .expect(401);
  });

  it('rejects POST /storage/upload without a token', () => {
    return request(app.getHttpServer()).post('/storage/upload').expect(401);
  });

  it('rejects a login with an external email', () => {
    return request(app.getHttpServer())
      .post('/user/login')
      .send({
        correo_institucional: 'usuario@gmail.com',
        password_hash: 'StrongPassword123',
      })
      .expect(400);
  });
});
