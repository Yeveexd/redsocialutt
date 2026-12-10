import { Transform, Type } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export const REPORT_TYPES = [
  "cuenta",
  "publicacion",
  "comentario",
  "conversacion",
  "grupo",
] as const;

export const REPORT_STATES = [
  "pendiente",
  "en_revision",
  "resuelto",
  "descartado",
] as const;

export type ReportType = (typeof REPORT_TYPES)[number];
export type ReportState = (typeof REPORT_STATES)[number];

export class CreateReportDto {
  @IsIn(REPORT_TYPES)
  tipo: ReportType;

  @IsUUID()
  objetivo_id: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(250)
  motivo: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MaxLength(440)
  descripcion?: string;
}

export class QueryReportsDto {
  @IsOptional()
  @IsIn(REPORT_TYPES)
  tipo?: ReportType;

  @IsOptional()
  @IsIn(REPORT_STATES)
  estado?: ReportState;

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

export class UpdateReportStatusDto {
  @IsIn(REPORT_STATES)
  estado: ReportState;
}
