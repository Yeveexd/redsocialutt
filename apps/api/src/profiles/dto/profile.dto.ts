import { Type } from "class-transformer";
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export class CreateProfileDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @Matches(/^[0-9A-Za-z-]+$/)
  matricula: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  carrera_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  cuatrimestre?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  biografia?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  avatar_url?: string;

  @IsOptional()
  @Matches(/^#[0-9A-Fa-f]{6}$/)
  color_fondo_perfil?: string;

  @IsOptional()
  @IsBoolean()
  perfil_privado?: boolean;
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @Matches(/^[0-9A-Za-z-]+$/)
  matricula?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  carrera_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  cuatrimestre?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  biografia?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  avatar_url?: string;

  @IsOptional()
  @Matches(/^#[0-9A-Fa-f]{6}$/)
  color_fondo_perfil?: string;

  @IsOptional()
  @IsBoolean()
  perfil_privado?: boolean;
}
