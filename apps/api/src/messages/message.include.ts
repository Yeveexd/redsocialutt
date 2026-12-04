import type { Prisma } from "../../generated/prisma/client.js";

export const messageUserSelect = {
  id: true,
  nombre: true,
  apellidos: true,
  PERFILES: {
    select: { avatar_url: true },
  },
} satisfies Prisma.USUARIOSSelect;

export const messageInclude = {
  USUARIOS: { select: messageUserSelect },
  MULTIMEDIA: true,
} satisfies Prisma.MENSAJESInclude;
