import {
  AVATAR_PREFIXES,
  type StorageService,
} from "../storage/storage.services.js";

export async function resolveStoredUrl(
  storage: StorageService,
  url: string,
): Promise<string> {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  try {
    return await storage.urlFirmada(url);
  } catch {
    return url;
  }
}

export async function mapMessage(
  message: any,
  storage: StorageService,
): Promise<any> {
  const remitente = message.USUARIOS;

  return {
    id: message.id,
    chat_id: message.chat_id,
    contenido: message.contenido,
    enviado_en: message.enviado_en,
    remitente: remitente
      ? {
          id: remitente.id,
          nombre: remitente.nombre,
          apellidos: remitente.apellidos,
          avatar_url: await storage.resolverUrl(
            remitente.PERFILES?.avatar_url,
            AVATAR_PREFIXES,
          ),
        }
      : null,
    multimedia: await Promise.all(
      (message.MULTIMEDIA ?? []).map(async (media: any) => ({
        id: media.id,
        tipo: media.tipo,
        url: await resolveStoredUrl(storage, media.url),
        mime_type: media.mime_type,
        tamano_bytes: Number(media.tamano_bytes),
        creado_en: media.creado_en,
      })),
    ),
  };
}
