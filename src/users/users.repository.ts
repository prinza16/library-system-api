import { Inject, Injectable } from "@nestjs/common";
import { PG_POOL } from "../database/database.module";
import { Pool } from "pg";

@Injectable()
export class UsersRepository {
    constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

    async findByUsername(username: string) {
        const result =  await this.pool.query(
            'SELECT * FROM library_users WHERE username = $1',
            [username],
        )
        return result.rows[0] || null
    }

    async findById(userId: number) {
        const result = await this.pool.query(
            'SELECT user_id, username, full_name, role, created_at FROM library_users WHERE user_id = $1',
            [userId],
        )
        return result.rows[0] || null
    }

    async findAll() {
        const result = await this.pool.query(
            'SELECT user_id, username, full_name, role, created_at FROM library_users ORDER BY user_id',
        )
        return result.rows
    }

    async update(userId: number, fullName: string, role: string, passwordHash: string | null) {
        const result = await this.pool.query(
            `UPDATE library_users
             SET full_name = $2, role = $3, password_hash = COALESCE($4, password_hash)
             WHERE user_id = $1
             RETURNING user_id, username, full_name, role, created_at`,
            [userId, fullName, role, passwordHash],
        )
        return result.rows[0]
    }

    async create(username: string, passwordHash: string, fullName: string, role: string) {
        const result = await this.pool.query(
            `INSERT INTO library_users (username, password_hash, full_name, role)
             VALUES ($1, $2, $3, $4)
             RETURNING user_id, username, full_name, role, created_at`,
            [username, passwordHash, fullName, role],
        )
        return result.rows[0]
    }
}