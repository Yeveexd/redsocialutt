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

export const SANCTION_TYPES = [
  "advertencia",
  "suspension",
  "veto",
  // Nombres tal como están en la base (sanciones_tipo_chk)
  "suspension_temporal",
  "veto_permanente",
] as const;
export type SanctionType = (typeof SANCTION_TYPES)[number];

/** Valor que acepta la columna SANCIONES.tipo. */
export type SanctionTypeDb = "advertencia" | "suspension_temporal" | "veto_permanente";

export function sanctionTypeDb(tipo: SanctionType): SanctionTypeDb {
  if (tipo === "suspension" || tipo === "suspension_temporal") return "suspension_temporal";
  if (tipo === "veto" || tipo === "veto_permanente") return "veto_permanente";
  return "advertencia";
}

export class CreateSanctionDto {
  @IsUUID()
  usuario_id: string;

  @IsIn(SANCTION_TYPES)
  tipo: SanctionType;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  motivo: string;

  @IsOptional()
  @IsUUID()
  reporte_id?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(365)
  dias?: number;
}

export class QueryUsersAdminDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MaxLength(120)
  q?: string;

  @IsOptional()
  @IsIn(["activo", "suspendido"])
  estado?: "activo" | "suspendido";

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
