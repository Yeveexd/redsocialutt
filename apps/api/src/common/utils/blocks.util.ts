import type { PrismaService } from "../../prisma/prisma.service.js";

/** Indica si existe un bloqueo en cualquier dirección entre dos usuarios. */
export async function areBlocked(
  prisma: PrismaService,
  a: string,
  b: string,
): Promise<boolean> {
  const bloqueo = await prisma.bLOQUEOS.findFirst({
    where: {
      OR: [
        { bloqueador_id: a, bloqueado_id: b },
        { bloqueador_id: b, bloqueado_id: a },
      ],
    },
    select: { bloqueador_id: true },
  });
  return !!bloqueo;
}

/** IDs de usuarios que bloquearon o fueron bloqueados por `userId`. */
export async function blockedUserIds(
  prisma: PrismaService,
  userId: string,
): Promise<string[]> {
  const bloqueos = await prisma.bLOQUEOS.findMany({
    where: { OR: [{ bloqueador_id: userId }, { bloqueado_id: userId }] },
    select: { bloqueador_id: true, bloqueado_id: true },
  });
  return [
    ...new Set(
      bloqueos.map((b) =>
        b.bloqueador_id === userId ? b.bloqueado_id : b.bloqueador_id,
      ),
    ),
  ];
}

/** Publicación no eliminada y visible para el usuario (sin bloqueos). */
export async function findVisiblePost(
  prisma: PrismaService,
  postId: string,
  userId: string,
) {
  const publicacion = await prisma.pUBLICACIONES.findFirst({
    where: { id: postId, eliminada_en: null },
    select: { id: true, autor_id: true },
  });
  if (!publicacion) return null;
  if (await areBlocked(prisma, userId, publicacion.autor_id)) return null;
  return publicacion;
}
