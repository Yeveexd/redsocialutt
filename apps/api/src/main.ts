import "dotenv/config";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NextFunction, Request, Response } from "express";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule, ObserveInstrument } from "./app.module.js";
import {
  LOCAL_UPLOADS_DIR,
  LOCAL_UPLOADS_PREFIX,
  StorageService,
} from "./storage/storage.services.js";
import { AvatarUrlInterceptor } from "./storage/avatar-url.interceptor.js";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
    res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    );
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
  });

  const origins = (process.env.ORIGIN ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: origins.length > 0 ? origins : true,
    methods:
      process.env.METHODS?.split(",") ??
      ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  // Archivos subidos cuando no hay S3 configurado (ver StorageService)
  app.useStaticAssets(LOCAL_UPLOADS_DIR, {
    prefix: `${LOCAL_UPLOADS_PREFIX}/`,
    index: false,
    dotfiles: "deny",
  });

  // Firma los avatar_url de todas las respuestas (en la base se guarda la clave)
  app.useGlobalInterceptors(new AvatarUrlInterceptor(app.get(StorageService)));

  app.enableShutdownHooks();

  await app.listen(process.env.PORT ?? 8000);
}
await bootstrap();