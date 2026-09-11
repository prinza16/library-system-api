import { Controller, Get, Inject } from '@nestjs/common';
import { PG_POOL } from './database/database.module';
import { Pool } from 'pg';

@Controller()
export class AppController {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  @Get('test-db')
  async testDb() {
    const result = await this.pool.query('SELECT NOW()')
    return result.rows[0]
  }
}
