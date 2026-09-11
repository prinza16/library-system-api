import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { BooksService } from './books.service';

@Controller('books')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  async findAll() {
    return this.booksService.getAllBooks();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.booksService.getBookById(+id);
  }

  @Post()
  @Roles('admin', 'librarian')
  async create(@Body() body: { title: string; author: string; publishedYear: number }) {
    return this.booksService.createBook(body.title, body.author, body.publishedYear);
  }

  @Patch(':id')
  @Roles('admin', 'librarian')
  async update(@Param('id') id: string, @Body() body: { title: string; author: string; publishedYear: number }) {
    return this.booksService.updateBook(+id, body.title, body.author, body.publishedYear);
  }

  @Delete(':id')
  @Roles('admin', 'librarian')
  async remove(@Param('id') id: string) {
    return this.booksService.deleteBook(+id);
  }
}