import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export const CHAT_TYPES = ["privado", "grupal"] as const;
export const CHAT_MEMBER_ROLES = ["administrador", "miembro"] as const;

export type ChatType = (typeof CHAT_TYPES)[number];
export type ChatMemberRole = (typeof CHAT_MEMBER_ROLES)[number];

export class CreatePrivateChatDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  usuario_id: string;
}

export class CreateGroupChatDto {
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @IsArray()
  @ArrayMaxSize(50)
  @ArrayUnique()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(36, { each: true })
  miembros_ids: string[] = [];
}

export class AddChatMemberDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  usuario_id: string;

  @IsOptional()
  @IsIn(CHAT_MEMBER_ROLES)
  rol?: ChatMemberRole;
}

export class UpdateChatMemberDto {
  @IsIn(CHAT_MEMBER_ROLES)
  rol: ChatMemberRole;
}

export class UpdateChatPreferencesDto {
  @IsOptional()
  @IsBoolean()
  fijado?: boolean;

  @IsOptional()
  @IsBoolean()
  archivado?: boolean;

  @IsOptional()
  @IsBoolean()
  eliminado?: boolean;
}

export class QueryChatsDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  busqueda?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pagina: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limite: number = 20;
}
