import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BooksRepository } from './books.repository';

@Injectable()
export class BooksService {
  constructor(private readonly booksRepository: BooksRepository) {}

  async getAllBooks() {
    return this.booksRepository.findAll();
  }

  async getBookById(bookId: number) {
    const book = await this.booksRepository.findById(bookId);
    if (!book) throw new NotFoundException('ไม่พบหนังสือเล่มนี้');
    return book;
  }

  async createBook(title: string, author: string, publishedYear: number) {
    return this.booksRepository.create(title, author, publishedYear);
  }

  async updateBook(bookId: number, title: string, author: string, publishedYear: number) {
    const updated = await this.booksRepository.update(bookId, title, author, publishedYear);
    if (!updated) throw new NotFoundException('ไม่พบหนังสือเล่มนี้');
    return updated;
  }

  async deleteBook(bookId: number) {
    let deleted;
    try {
      deleted = await this.booksRepository.delete(bookId);
    } catch (err: any) {
      // 23503 = foreign key violation: หนังสือเล่มนี้ถูกอ้างอิงในตารางการยืม
      if (err?.code === '23503') {
        throw new ConflictException('ลบไม่ได้ เพราะหนังสือเล่มนี้มีประวัติการยืมในระบบ');
      }
      throw err;
    }
    if (!deleted) throw new NotFoundException('ไม่พบหนังสือเล่มนี้');
    return deleted;
  }
}