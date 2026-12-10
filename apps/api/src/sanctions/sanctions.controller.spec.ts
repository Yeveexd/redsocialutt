import { Test, TestingModule } from "@nestjs/testing";
import { vi } from "vitest";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { SanctionsController } from "./sanctions.controller.js";
import { SanctionsService } from "./sanctions.service.js";

describe("SanctionsController", () => {
  let controller: SanctionsController;
  const sanctions = {
    listUsers: vi.fn(),
    create: vi.fn(),
    reactivateUser: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SanctionsController],
      providers: [{ provide: SanctionsService, useValue: sanctions }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<SanctionsController>(SanctionsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
