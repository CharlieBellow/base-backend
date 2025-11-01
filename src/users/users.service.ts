import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PgService } from 'src/db/pg.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private pg: PgService) {}

  private async ensureTable() {
    await this.pg.ensureTable();
  }

  async create(createUserDto: CreateUserDto) {
    const { email, name, commit } = createUserDto;
    await this.ensureTable();

    const existingRes = await this.pg.query(
      'SELECT id FROM users WHERE email = $1',
      [email],
    );
    if (existingRes.rowCount && existingRes.rowCount > 0) {
      throw new BadRequestException('Usuário já cadastrado');
    }

    const id =
      (globalThis as any).crypto?.randomUUID?.() ??
      require('crypto').randomUUID();
    await this.pg.query(
      'INSERT INTO users(id,email,name,commit) VALUES($1,$2,$3,$4)',
      [id, email, name, commit ?? ''],
    );

    const res = await this.pg.query(
      'SELECT id,email,name,commit FROM users WHERE id = $1',
      [id],
    );
    return res.rows[0];
  }

  async findAll() {
    await this.ensureTable();
    const res = await this.pg.query(
      'SELECT id,email,name,commit FROM users ORDER BY id DESC',
    );
    return res.rows;
  }

  async findOne(id: string) {
    await this.ensureTable();
    const res = await this.pg.query(
      'SELECT id,email,name,commit FROM users WHERE id = $1',
      [id],
    );
    if (!res.rowCount) throw new NotFoundException('Usuário não encontrado');
    return res.rows[0];
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    await this.ensureTable();
    const fields = Object.keys(updateUserDto);
    if (!fields.length) return this.findOne(id);
    const sets = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
    const values = fields.map((f) => (updateUserDto as any)[f]);
    await this.pg.query(`UPDATE users SET ${sets} WHERE id = $1`, [
      id,
      ...values,
    ]);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.ensureTable();
    await this.pg.query('DELETE FROM users WHERE id = $1', [id]);
    return { success: true };
  }
}
