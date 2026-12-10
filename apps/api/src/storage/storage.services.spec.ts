import { lastValueFrom, of } from "rxjs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AvatarUrlInterceptor } from "./avatar-url.interceptor.js";
import { AVATAR_PREFIXES, StorageService } from "./storage.services.js";

const ENDPOINT = "https://proyecto.storage.supabase.co/storage/v1/s3";
const BUCKET = "Archivos_multimedia";

describe("StorageService.resolverUrl", () => {
  const original = { ...process.env };
  let storage: StorageService;

  beforeEach(() => {
    Object.assign(process.env, {
      S3_REGION: "us-west-2",
      S3_BUCKET: BUCKET,
      S3_ENDPOINT: ENDPOINT,
      S3_ACCESS_KEY_ID: "test-key",
      S3_SECRET_ACCESS_KEY: "test-secret",
    });
    storage = new StorageService();
  });

  afterEach(() => {
    process.env = { ...original };
  });

  const esFirmadaPara = (url: string | null, key: string) => {
    expect(url).toBeTruthy();
    const u = new URL(url!);
    expect(u.pathname).toBe(`/storage/v1/s3/${BUCKET}/${key}`);
    expect(u.searchParams.get("X-Amz-Signature")).toBeTruthy();
  };

  it("firma una clave guardada", async () => {
    esFirmadaPara(await storage.resolverUrl("avatares/1-foto.png"), "avatares/1-foto.png");
  });

  it("vuelve a firmar una URL firmada vieja del bucket", async () => {
    const vieja = `${ENDPOINT}/${BUCKET}/pruebas/1-foto.png?X-Amz-Expires=3600&X-Amz-Signature=abc`;
    esFirmadaPara(await storage.resolverUrl(vieja), "pruebas/1-foto.png");
  });

  it("resuelve /storage/file/<clave> sin importar el host guardado", async () => {
    const url = "http://localhost:8000/storage/file/avatares/1-foto.png";
    esFirmadaPara(await storage.resolverUrl(url), "avatares/1-foto.png");
  });

  it("deja intactas las URLs externas", async () => {
    const externa = "https://cdn.ejemplo.com/a.png";
    expect(await storage.resolverUrl(externa)).toBe(externa);
  });

  it("no firma claves fuera de las carpetas de avatar", async () => {
    expect(await storage.resolverUrl("chats/x/y/archivo.pdf", AVATAR_PREFIXES)).toBeNull();
    expect(await storage.resolverUrl("avatares/../chats/a.pdf", AVATAR_PREFIXES)).toBeNull();
  });

  it("devuelve null si no hay avatar", async () => {
    expect(await storage.resolverUrl(null)).toBeNull();
    expect(await storage.resolverUrl("")).toBeNull();
  });

  it("el interceptor firma avatar_url anidados y respeta otros campos", async () => {
    const interceptor = new AvatarUrlInterceptor(storage);
    const fecha = new Date();
    const body = {
      data: [{ autor: { avatar_url: "avatares/a.png", nombre: "Ana" }, creado_en: fecha }],
      avatar_url: null,
    };
    const ctx = { getType: () => "http" } as never;
    const out = (await lastValueFrom(
      interceptor.intercept(ctx, { handle: () => of(body) }),
    )) as typeof body;

    esFirmadaPara(out.data[0].autor.avatar_url, "avatares/a.png");
    expect(out.data[0].autor.nombre).toBe("Ana");
    expect(out.data[0].creado_en).toBe(fecha);
    expect(out.avatar_url).toBeNull();
  });
});
