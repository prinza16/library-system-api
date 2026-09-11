import { Body, Controller, Get, Post, UseGuards, Req } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async create(@Req() req: Request, @Body() body: { username: string; password: string; fullName: string; role: string }) {
    return this.usersService.createUser((req.user as any).role, body.username, body.password, body.fullName, body.role);
  }

  @Get()
  async findAll() {
    return this.usersService.getAllUsers();
  }
}