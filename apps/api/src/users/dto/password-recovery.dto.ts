import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

const CORREO_INSTITUCIONAL =
  /^(?:[0-9]{8,10}@uttcampus\.edu\.mx|[a-zA-Z0-9._%+-]+@utt\.edu\.mx)$/;

export class ForgotPasswordDto {
  @IsString()
  @IsNotEmpty()
  @IsEmail({})
  @MaxLength(254)
  @Matches(CORREO_INSTITUCIONAL)
  correo_institucional: string;
}

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  @IsEmail({})
  @MaxLength(254)
  @Matches(CORREO_INSTITUCIONAL)
  correo_institucional: string;

  @IsString()
  @Matches(/^[0-9]{6}$/)
  codigo: string;

  @IsString()
  @MinLength(12)
  @MaxLength(128)
  @Matches(/\S/)
  password_nueva: string;
}

export class VerifyEmailDto {
  @IsString()
  @IsNotEmpty()
  @IsEmail({})
  @MaxLength(254)
  @Matches(CORREO_INSTITUCIONAL)
  correo_institucional: string;

  @IsString()
  @Matches(/^[0-9]{6}$/)
  codigo: string;
}
