import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { ReactionsController } from "./reactions.controller.js";
import { ReactionsService } from "./reactions.service.js";

describe("ReactionsController", () => {
  let controller: ReactionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReactionsController],
      providers: [{ provide: ReactionsService, useValue: {} }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ReactionsController>(ReactionsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
