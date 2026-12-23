import { Controller, Get, Inject } from '@nestjs/common';
import { PG_POOL } from './database/database.module';
import { Pool } from 'pg';

@Controller()
export class AppController {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  // ใช้เป็นจุดเช็กสถานะ (health check) ให้บริการ uptime ยิงเป็นระยะ ช่วยให้ API ไม่หลับ
  // และทำให้ฐานข้อมูลมีกิจกรรมเสมอ ไม่คืนข้อมูลอะไรเกินจำเป็น
  @Get('health')
  async health() {
    await this.pool.query('SELECT 1');
    return { status: 'ok' };
  }
}
