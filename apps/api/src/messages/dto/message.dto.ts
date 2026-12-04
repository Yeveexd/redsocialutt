import { Transform, Type } from "class-transformer";
import {
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

export const CHAT_MEDIA_TYPES = ["imagen", "video", "documento"] as const;

export type ChatMediaType = (typeof CHAT_MEDIA_TYPES)[number];

export interface UploadedMessageFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

export class MessageMediaDto {
  @IsIn(CHAT_MEDIA_TYPES)
  tipo: ChatMediaType;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  url: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  mime_type: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  tamano_bytes: number;
}

export class SendMessageDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MaxLength(5000)
  contenido?: string;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => MessageMediaDto)
  multimedia?: MessageMediaDto[];
}

export class QueryMessagesDto {
  @IsOptional()
  @IsDateString()
  antes_de?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limite: number = 30;
}
