import { Test, TestingModule } from "@nestjs/testing";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { FriendshipsController } from "./friendships.controller.js";
import { FriendshipsService } from "./friendships.service.js";

describe("FriendshipsController", () => {
  let controller: FriendshipsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FriendshipsController],
      providers: [{ provide: FriendshipsService, useValue: {} }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<FriendshipsController>(FriendshipsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
