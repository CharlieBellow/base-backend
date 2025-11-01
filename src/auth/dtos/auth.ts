import { IsEmail, IsNotEmpty } from 'class-validator';

export class SignupDTO {
  @IsEmail()
  email: string;
  @IsNotEmpty({ message: 'Compromisso é obrigatório' })
  commit: string;
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  name: string;
}
export class SigninDTO {
  @IsEmail()
  email: string;
  @IsNotEmpty({ message: 'Commit é obrigatória' })
  commit: string;
}
