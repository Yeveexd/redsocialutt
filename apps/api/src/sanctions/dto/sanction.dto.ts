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

export const SANCTION_TYPES = ["advertencia", "suspension", "veto"] as const;
export type SanctionType = (typeof SANCTION_TYPES)[number];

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
