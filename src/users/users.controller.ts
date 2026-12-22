import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards, Req } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles('admin', 'librarian')
  async create(@Req() req: Request, @Body() body: { username: string; password: string; fullName: string; role: string }) {
    return this.usersService.createUser((req.user as any).role, body.username, body.password, body.fullName, body.role);
  }

  @Patch(':id')
  @Roles('admin', 'librarian')
  async update(
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { fullName?: string; role?: string; password?: string },
  ) {
    return this.usersService.updateUser(req.user as any, id, body);
  }

  @Get()
  @Roles('admin', 'librarian')
  async findAll() {
    return this.usersService.getAllUsers();
  }
}
