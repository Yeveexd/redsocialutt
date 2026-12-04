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
  ValidateNested,
} from "class-validator";

export const POST_TYPES = ["texto", "imagen", "video"] as const;
export const POST_MEDIA_TYPES = ["imagen", "video"] as const;

export type PostType = (typeof POST_TYPES)[number];
export type PostMediaType = (typeof POST_MEDIA_TYPES)[number];

export interface UploadedPostFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

export class PostMediaDto {
  @IsIn(POST_MEDIA_TYPES)
  tipo: PostMediaType;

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

export class CreatePostDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MaxLength(5000)
  contenido?: string;

  @IsOptional()
  @IsIn(POST_TYPES)
  tipo?: PostType;

  @IsOptional()
  @IsUUID()
  publicacion_origen_id?: string;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => PostMediaDto)
  multimedia?: PostMediaDto[];
}

export class QueryPostsDto {
  @IsOptional()
  @IsUUID()
  autor_id?: string;

  @IsOptional()
  @IsIn(POST_TYPES)
  tipo?: PostType;

  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MaxLength(150)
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