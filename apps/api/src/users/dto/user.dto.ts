import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  Matches,
} from "class-validator";

export class Create {
  @IsString()
  @IsNotEmpty()
  @MinLength(12)
  @MaxLength(128)
  @Matches(/\S/)
  password_hash: string;

  @IsString()
  @IsNotEmpty()
  @IsEmail({})
  @MaxLength(254)
  @Matches(/^[a-zA-Z0-9._%+-]+@(uttcampus\.edu\.mx|utt\.edu\.mx)$/)
  correo_institucional: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(60)
  @Matches(/^[\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+)*$/u)
  nombre: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  @Matches(/^[\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+)*$/u)
  apellidos: string;
}

export class Login {
  @IsString()
  @IsNotEmpty()
  @IsEmail({})
  @MaxLength(254)
  @Matches(/^[a-zA-Z0-9._%+-]+@(uttcampus\.edu\.mx|utt\.edu\.mx)$/)
  correo_institucional: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  password_hash: string;
}
