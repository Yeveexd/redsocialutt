import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";

export const ANNOUNCEMENT_CATEGORIES = [
  "academico",
  "administrativo",
  "evento",
] as const;

export const ANNOUNCEMENT_SCOPES = ["general", "carrera", "grado"] as const;

export type AnnouncementCategory = (typeof ANNOUNCEMENT_CATEGORIES)[number];
export type AnnouncementScope = (typeof ANNOUNCEMENT_SCOPES)[number];

export class CreateAnnouncementDto {
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  titulo: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  contenido: string;

  @IsIn(ANNOUNCEMENT_CATEGORIES)
  categoria: AnnouncementCategory;

  @Transform(({ value }) =>
    typeof value === "string" ? value.toLowerCase() === "true" : value,
  )
  @IsBoolean()
  urgente: boolean;

  @IsIn(ANNOUNCEMENT_SCOPES)
  alcance: AnnouncementScope;

  @ValidateIf((o: CreateAnnouncementDto) => o.alcance !== "general")
  @Type(() => Number)
  @IsInt()
  @Min(1)
  carrera_id?: number;

  @ValidateIf((o: CreateAnnouncementDto) => o.alcance === "grado")
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  cuatrimestre?: number;
}

export class QueryAnnouncementsDto {
  @IsOptional()
  @IsIn(ANNOUNCEMENT_CATEGORIES)
  categoria?: AnnouncementCategory;

  @IsOptional()
  @IsIn(ANNOUNCEMENT_SCOPES)
  alcance?: AnnouncementScope;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === "string" ? value.toLowerCase() === "true" : value,
  )
  @IsBoolean()
  urgente?: boolean;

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
  @MaxLength(150)
  busqueda?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === "string" ? value.toLowerCase() === "true" : value,
  )
  @IsBoolean()
  incluir_todos?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pagina: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limite: number = 20;
}