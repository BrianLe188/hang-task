import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CredentialDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(3)
  password: string;
}

export class SignInDto extends CredentialDto {}

export class SignUpDto extends CredentialDto {
  @IsString()
  name: string;
}

export class OAuthSignInDto {
  @IsEmail()
  email: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  picture?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
