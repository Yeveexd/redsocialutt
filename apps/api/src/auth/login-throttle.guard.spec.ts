import { HttpException, HttpStatus } from "@nestjs/common";
import type { ExecutionContext } from "@nestjs/common";
import { LoginThrottleGuard } from "./login-throttle.guard.js";

const context = (correo: string, ip = "10.0.0.1"): ExecutionContext =>
  ({
    switchToHttp: () => ({
      getRequest: () => ({ ip, body: { correo_institucional: correo } }),
    }),
  }) as unknown as ExecutionContext;

describe("LoginThrottleGuard", () => {
  it("allows five attempts and blocks the sixth for the same account", () => {
    const guard = new LoginThrottleGuard();
    const ctx = context("bloqueo@utt.edu.mx");

    for (let intento = 0; intento < 5; intento += 1) {
      expect(guard.canActivate(ctx)).toBe(true);
    }

    expect(() => guard.canActivate(ctx)).toThrow(HttpException);
    try {
      guard.canActivate(ctx);
    } catch (error) {
      expect((error as HttpException).getStatus()).toBe(
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  });

  it("keeps a separate counter for each account", () => {
    const guard = new LoginThrottleGuard();
    const cuentaA = context("cuenta.a@utt.edu.mx");
    const cuentaB = context("cuenta.b@utt.edu.mx");

    for (let intento = 0; intento < 5; intento += 1) {
      expect(guard.canActivate(cuentaA)).toBe(true);
    }

    expect(guard.canActivate(cuentaB)).toBe(true);
  });

  it("blocks attempts from the same address even when the account changes", () => {
    const guard = new LoginThrottleGuard();
    const ip = "10.0.0.99";

    for (let intento = 0; intento < 60; intento += 1) {
      expect(guard.canActivate(context(`cuenta-${intento}@utt.edu.mx`, ip))).toBe(
        true,
      );
    }

    expect(() =>
      guard.canActivate(context("otra-cuenta@utt.edu.mx", ip)),
    ).toThrow(HttpException);
  });
});
