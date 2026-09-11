import { Injectable, ConflictException, ForbiddenException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async createUser(
    creatorRole: string,
    username: string,
    password: string,
    fullName: string,
    role: string,
  ) {
    if (creatorRole === 'librarian' && role !== 'member') {
      throw new ForbiddenException('บรรณารักษ์สร้างได้แค่บัญชีสมาชิกเท่านั้น');
    }
    if (creatorRole === 'member') {
      throw new ForbiddenException('ไม่มีสิทธิ์สร้างบัญชี');
    }

    const existing = await this.usersRepository.findByUsername(username);
    if (existing) {
      throw new ConflictException('username นี้มีอยู่แล้ว');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    return this.usersRepository.create(username, passwordHash, fullName, role);
  }

  async getAllUsers() {
    return this.usersRepository.findAll();
  }
}