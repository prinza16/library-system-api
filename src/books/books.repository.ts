import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../database/database.module';

@Injectable()
export class BooksRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async findAll() {
    const result = await this.pool.query(
      'SELECT * FROM library_books ORDER BY book_id',
    );
    return result.rows;
  }

  async findById(bookId: number) {
    const result = await this.pool.query(
      'SELECT * FROM library_books WHERE book_id = $1',
      [bookId],
    );
    return result.rows[0] || null;
  }

  async create(title: string, author: string, publishedYear: number) {
    const result = await this.pool.query(
      `INSERT INTO library_books (title, author, published_year)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [title, author, publishedYear],
    );
    return result.rows[0];
  }

  async update(bookId: number, title: string, author: string, publishedYear: number) {
    const result = await this.pool.query(
      `UPDATE library_books SET title = $1, author = $2, published_year = $3
       WHERE book_id = $4
       RETURNING *`,
      [title, author, publishedYear, bookId],
    );
    return result.rows[0] || null;
  }

  async delete(bookId: number) {
    const result = await this.pool.query(
      'DELETE FROM library_books WHERE book_id = $1 RETURNING *',
      [bookId],
    );
    return result.rows[0] || null;
  }
}