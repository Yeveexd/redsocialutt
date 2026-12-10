import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from "@nestjs/common";
import type { Request } from "express";

const WINDOW_MS = 60_000;
const MAX_ATTEMPTS_PER_EMAIL = 5;
const MAX_ATTEMPTS_PER_IP = 60;
const MAX_KEYS = 10_000;

const emailAttempts = new Map<string, number[]>();
const ipAttempts = new Map<string, number[]>();

const recientes = (store: Map<string, number[]>, key: string, now: number) => {
  const tiempos = (store.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  store.set(key, tiempos);
  return tiempos;
};

const registrar = (store: Map<string, number[]>, key: string, now: number) => {
  const tiempos = recientes(store, key, now);
  tiempos.push(now);
  store.set(key, tiempos);
};

@Injectable()
export class LoginThrottleGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const now = Date.now();
    const ip = request.ip ?? request.socket?.remoteAddress ?? "unknown";
    const correo =
      typeof request.body?.correo_institucional === "string"
        ? request.body.correo_institucional.trim().toLowerCase()
        : "";
    const emailKey = correo || "sin-correo";

    if (recientes(emailAttempts, emailKey, now).length >= MAX_ATTEMPTS_PER_EMAIL) {
      throw new HttpException(
        "Demasiados intentos. Intenta de nuevo en un minuto.",
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (recientes(ipAttempts, ip, now).length >= MAX_ATTEMPTS_PER_IP) {
      throw new HttpException(
        "Demasiados intentos. Intenta de nuevo en un minuto.",
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    registrar(emailAttempts, emailKey, now);
    registrar(ipAttempts, ip, now);

    if (emailAttempts.size > MAX_KEYS || ipAttempts.size > MAX_KEYS) {
      for (const [key, tiempos] of emailAttempts) {
        if (!tiempos.some((time) => now - time < WINDOW_MS)) emailAttempts.delete(key);
      }
      for (const [key, tiempos] of ipAttempts) {
        if (!tiempos.some((time) => now - time < WINDOW_MS)) ipAttempts.delete(key);
      }
    }

    return true;
  }
}
