import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class PgService implements OnModuleDestroy {
  private pool: Pool;
  private logger = new Logger(PgService.name);
  private tableEnsured = false;

  constructor() {
    const connectionString =
      process.env.DATABASE_URL || process.env.DATABASE_URL_UNPOOLED;
    this.pool = new Pool({ connectionString });
    // optional: tune pool config here
  }

  async ensureTable() {
    if (this.tableEnsured) return;
    const sql = `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      commit TEXT
    );`;
    await this.query(sql);
    this.tableEnsured = true;
  }

  async query(text: string, params?: any[]) {
    try {
      const res = await this.pool.query(text, params);
      return res;
    } catch (err) {
      this.logger.error('Query error', err);
      throw err;
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
