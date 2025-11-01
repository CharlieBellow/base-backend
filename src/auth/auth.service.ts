import { BadRequestException, Injectable } from '@nestjs/common';
import { SignupDTO } from 'src/auth/dtos/auth';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private prismaService: PrismaService) {}

  // Apenas cria um usuário simples (nome, email, commit)
  async signup(data: SignupDTO) {
    if (!data.email) {
      throw new BadRequestException('Email é obrigatório');
    }

    const userAlreadyExists = await this.prismaService.user.findUnique({
      where: { email: data.email },
    });

    if (userAlreadyExists) {
      throw new BadRequestException('Usuário já cadastrado');
    }

    const user = await this.prismaService.user.create({
      data: {
        email: data.email,
        name: data.name,
        commit: data.commit ?? '',
      },
    });

    // Retorna dados públicos do usuário
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      commit: user.commit,
    };
  }
}
