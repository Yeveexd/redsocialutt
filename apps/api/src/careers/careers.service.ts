import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class CareersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const data = await this.prisma.cARRERAS.findMany({
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true, edificio: true },
    });
    return { data };
  }
}
