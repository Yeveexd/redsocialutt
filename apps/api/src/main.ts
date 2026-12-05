import "dotenv/config";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule, ObserveInstrument } from "./app.module.js";
import {
  LOCAL_UPLOADS_DIR,
  LOCAL_UPLOADS_PREFIX,
} from "./storage/storage.services.js";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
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

  app.enableShutdownHooks();

  await app.listen(process.env.PORT ?? 8000);
}
await bootstrap();