import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { BorrowingsRepository } from './borrowings.repository';

@Injectable()
export class BorrowingsService {
  constructor(private readonly borrowingsRepository: BorrowingsRepository) {}

  async borrowBook(bookId: number, userId: number) {
    try {
      return await this.borrowingsRepository.borrowBook(bookId, userId);
    } catch (err: any) {
      // ข้อความ error จาก RAISE EXCEPTION ใน PostgreSQL จะมาอยู่ใน err.message
      throw new BadRequestException(err.message);
    }
  }

  async returnBook(borrowId: number, user: { userId: number; role: string }) {
    // สมาชิกคืนได้เฉพาะรายการของตัวเอง ส่วนบรรณารักษ์คืนแทนได้
    if (user.role === 'member') {
      const ownerId = await this.borrowingsRepository.findOwnerId(borrowId);
      if (ownerId !== user.userId) {
        throw new ForbiddenException('คืนได้เฉพาะรายการยืมของตัวเอง');
      }
    }
    try {
      return await this.borrowingsRepository.returnBook(borrowId);
    } catch (err: any) {
      throw new BadRequestException(err.message);
    }
  }

  async getAllBorrowings() {
    return this.borrowingsRepository.findAll();
  }

  async getMyBorrowings(userId: number) {
    return this.borrowingsRepository.findByUserId(userId);
  }

  async getOverdueBorrowings() {
    return this.borrowingsRepository.findOverdue();
  }
}