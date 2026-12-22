import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../database/database.module';

@Injectable()
export class BorrowingsRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async borrowBook(bookId: number, userId: number, loanDays: number = 7) {
    const result = await this.pool.query(
      'SELECT * FROM borrow_book($1, $2, $3)',
      [bookId, userId, loanDays],
    );
    return result.rows[0];
  }

  async returnBook(borrowId: number) {
    const result = await this.pool.query(
      'SELECT * FROM return_book($1)',
      [borrowId],
    );
    return result.rows[0];
  }

  async findOwnerId(borrowId: number): Promise<number | null> {
    const result = await this.pool.query(
      'SELECT user_id FROM library_borrowings WHERE borrow_id = $1',
      [borrowId],
    );
    return result.rows[0]?.user_id ?? null;
  }

  async findAll() {
    const result = await this.pool.query(
      `SELECT br.*, bk.title AS book_title, u.full_name AS borrower_name
       FROM library_borrowings br
       JOIN library_books bk ON br.book_id = bk.book_id
       JOIN library_users u ON br.user_id = u.user_id
       ORDER BY br.borrow_id DESC`,
    );
    return result.rows;
  }

  async findByUserId(userId: number) {
    const result = await this.pool.query(
      `SELECT br.*, bk.title AS book_title
       FROM library_borrowings br
       JOIN library_books bk ON br.book_id = bk.book_id
       WHERE br.user_id = $1
       ORDER BY br.borrow_id DESC`,
      [userId],
    );
    return result.rows;
  }

  async findOverdue() {
    const result = await this.pool.query('SELECT * FROM vw_overdue_borrowings');
    return result.rows;
  }
}