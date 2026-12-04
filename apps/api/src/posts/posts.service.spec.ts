import { Test, TestingModule } from "@nestjs/testing";
import { BadRequestException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { PostsService } from "./posts.service.js";

describe("PostsService", () => {
  let service: PostsService;
  const prisma = {
    pUBLICACIONES: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PostsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<PostsService>(PostsService);
    vi.clearAllMocks();
  });

  it("creates a post under the authenticated user's id", async () => {
    prisma.pUBLICACIONES.create.mockResolvedValue({ id: "post-id" });

    await service.createPost("user-id", "  Hola comunidad  ");

    expect(prisma.pUBLICACIONES.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          autor_id: "user-id",
          contenido: "Hola comunidad",
          tipo: "TEXTO",
        },
      }),
    );
  });

  it("rejects empty post content", () => {
    expect(() => service.createPost("user-id", "  ")).toThrow(
      BadRequestException,
    );
    expect(prisma.pUBLICACIONES.create).not.toHaveBeenCalled();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
