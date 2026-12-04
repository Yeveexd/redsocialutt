import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../prisma/prisma.service.js";
import { AnnouncementsGateway } from "./announcements.gateway.js";
import { AnnouncementsService } from "./announcements.service.js";

describe("AnnouncementsService", () => {
  let service: AnnouncementsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnnouncementsService,
        { provide: PrismaService, useValue: {} },
        { provide: AnnouncementsGateway, useValue: {} },
      ],
    }).compile();

    service = module.get<AnnouncementsService>(AnnouncementsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
