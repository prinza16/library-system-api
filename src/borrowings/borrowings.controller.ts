import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { BorrowingsService } from './borrowings.service';

@Controller('borrowings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowingsController {
  constructor(private readonly borrowingsService: BorrowingsService) {}

  @Post('borrow')
  @Roles('member', 'librarian')
  async borrow(@Req() req: Request, @Body() body: { bookId: number }) {
    const userId = (req.user as any).userId;
    return this.borrowingsService.borrowBook(body.bookId, userId);
  }

  @Post('return/:id')
  @Roles('member', 'librarian')
  async return(@Req() req: Request, @Param('id') id: string) {
    return this.borrowingsService.returnBook(+id, req.user as any);
  }

  @Get()
  @Roles('admin', 'librarian')
  async findAll() {
    return this.borrowingsService.getAllBorrowings();
  }

  @Get('my')
  @Roles('member', 'librarian')
  async myBorrowings(@Req() req: Request) {
    const userId = (req.user as any).userId;
    return this.borrowingsService.getMyBorrowings(userId);
  }

  @Get('overdue')
  @Roles('admin', 'librarian')
  async overdue() {
    return this.borrowingsService.getOverdueBorrowings();
  }
}