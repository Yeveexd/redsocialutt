import { Test, TestingModule } from "@nestjs/testing";
import { vi } from "vitest";
import { CareersController } from "./careers.controller.js";
import { CareersService } from "./careers.service.js";

describe("CareersController", () => {
  let controller: CareersController;
  const careers = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CareersController],
      providers: [{ provide: CareersService, useValue: careers }],
    }).compile();

    controller = module.get<CareersController>(CareersController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
