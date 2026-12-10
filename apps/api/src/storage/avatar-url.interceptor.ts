import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { from, mergeMap, type Observable } from "rxjs";
import { AVATAR_PREFIXES, StorageService } from "./storage.services.js";

const CAMPOS = new Set(["avatar_url"]);
const MAX_PROFUNDIDAD = 12;

/**
 * En la base se guarda la clave del avatar (o, en registros viejos, una URL
 * firmada que ya venció). Este interceptor reemplaza cada `avatar_url` de las
 * respuestas HTTP por una URL firmada vigente, así ningún endpoint tiene que
 * acordarse de hacerlo.
 */
@Injectable()
export class AvatarUrlInterceptor implements NestInterceptor {
  constructor(private readonly storage: StorageService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== "http") return next.handle();
    return next.handle().pipe(mergeMap((body) => from(this.resolver(body, 0))));
  }

  private async resolver(valor: unknown, profundidad: number): Promise<unknown> {
    if (profundidad > MAX_PROFUNDIDAD || valor === null || typeof valor !== "object") {
      return valor;
    }

    if (Array.isArray(valor)) {
      await Promise.all(valor.map((v) => this.resolver(v, profundidad + 1)));
      return valor;
    }

    // Solo objetos planos (no Date, Buffer, streams, etc.)
    const proto = Object.getPrototypeOf(valor);
    if (proto !== Object.prototype && proto !== null) return valor;

    const obj = valor as Record<string, unknown>;
    await Promise.all(
      Object.entries(obj).map(async ([clave, v]) => {
        if (CAMPOS.has(clave) && typeof v === "string") {
          obj[clave] = await this.storage.resolverUrl(v, AVATAR_PREFIXES);
        } else if (v && typeof v === "object") {
          await this.resolver(v, profundidad + 1);
        }
      }),
    );
    return obj;
  }
}
