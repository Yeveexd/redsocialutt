import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  InternalServerErrorException,
  Post,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { hashPassword } from "../common/utils/bcrypt/hash.util.js";
import { Create, Login } from "./dto/user.dto.js";
import { UserService } from "./user.service.js";
import { JwtService } from "@nestjs/jwt";

@Controller("user")
export class UserController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  @Get()
  findAll() {
    return this.prisma.uSUARIOS.findMany();
  }

  @Post()
  async Create(@Body() user: Create) {
    try {
      if (
        !user.nombre?.trim() ||
        !user.correo_institucional?.trim() ||
        !user.password_hash?.trim()
      ) {
        throw new BadRequestException("Todos los campos son obligatorios");
      }

      const passwordHash = await hashPassword(user.password_hash);

      return await this.prisma.uSUARIOS.create({
        data: {
          ...user,
          password_hash: passwordHash,
          rol_id: 1,
          estado: "activo",
        },
      });
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new InternalServerErrorException("Error al crear el usuario");
    }
  }

  @Post("login")
  async login(@Body() login: Login) {
    return this.userService.login(login);
  }

  // @Get("email/Get-Code")
  // async verifyEmail() {
  //   this.jwtService.verify();
  // }
}
