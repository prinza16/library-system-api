import { Injectable, NotFoundException } from '@nestjs/common';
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
    const deleted = await this.booksRepository.delete(bookId);
    if (!deleted) throw new NotFoundException('ไม่พบหนังสือเล่มนี้');
    return deleted;
  }
}