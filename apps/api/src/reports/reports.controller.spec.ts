import { Test, TestingModule } from "@nestjs/testing";
import { vi } from "vitest";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { ReportsController } from "./reports.controller.js";
import { ReportsService } from "./reports.service.js";

describe("ReportsController", () => {
  let controller: ReportsController;
  const reports = {
    create: vi.fn(),
    findAll: vi.fn(),
    stats: vi.fn(),
    updateStatus: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReportsController],
      providers: [{ provide: ReportsService, useValue: reports }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ReportsController>(ReportsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
