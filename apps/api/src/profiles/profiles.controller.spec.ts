import { ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProfilesController } from './profiles.controller.js';

describe('ProfilesController', () => {
  let controller: ProfilesController;
  const prisma = {
    pERFILES: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };
  const yo = { id: 'u1' };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfilesController],
      providers: [{ provide: PrismaService, useValue: prisma }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ProfilesController>(ProfilesController);
  });

  it('no expone password_hash al consultar un perfil', async () => {
    prisma.pERFILES.findUnique.mockResolvedValue({
      usuario_id: 'u1',
      USUARIOS: { nombre: 'A', apellidos: 'B', correo_institucional: 'a@b', rol_id: 1 },
    });
    await controller.findOne('u1');
    const args = prisma.pERFILES.findUnique.mock.calls[0][0];
    expect(args.include.USUARIOS.select.password_hash).toBeUndefined();
  });

  it('crea el perfil del usuario con sesión y guarda la foto', async () => {
    prisma.pERFILES.findUnique.mockResolvedValue(null);
    prisma.pERFILES.create.mockResolvedValue({});
    await controller.create(yo, {
      matricula: '123',
      avatar_url: 'avatares/1-foto.png',
      usuario_id: 'otro',
    } as never);
    const { data } = prisma.pERFILES.create.mock.calls[0][0];
    expect(data.usuario_id).toBe('u1');
    expect(data.avatar_url).toBe('avatares/1-foto.png');
  });

  it('no deja editar el perfil de otra persona', async () => {
    await expect(controller.update(yo, 'u2', { biografia: 'x' })).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(prisma.pERFILES.update).not.toHaveBeenCalled();
  });

  it('solo actualiza campos editables', async () => {
    prisma.pERFILES.findUnique.mockResolvedValue({ usuario_id: 'u1' });
    prisma.pERFILES.update.mockResolvedValue({});
    await controller.update(yo, 'u1', { avatar_url: 'avatares/2.png', usuario_id: 'u9' } as never);
    const { data } = prisma.pERFILES.update.mock.calls[0][0];
    expect(data).toEqual({ avatar_url: 'avatares/2.png' });
  });
});
