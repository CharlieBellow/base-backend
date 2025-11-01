import { IsEmail, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsNotEmpty({ message: 'Nome é obrigatório' })
  name: string;

  @IsOptional()
  commit?: string;
}
