import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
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

  async updateUser(
    editor: { userId: number; role: string },
    targetId: number,
    changes: { fullName?: string; role?: string; password?: string },
  ) {
    const target = await this.usersRepository.findById(targetId);
    if (!target) throw new NotFoundException('ไม่พบบัญชีนี้');

    const fullName = (changes.fullName ?? target.full_name).trim();
    const role = changes.role ?? target.role;

    if (!fullName) throw new BadRequestException('กรุณากรอกชื่อ-นามสกุล');
    if (!['admin', 'librarian', 'member'].includes(role)) {
      throw new BadRequestException('บทบาทไม่ถูกต้อง');
    }
    if (editor.role === 'librarian' && (target.role !== 'member' || role !== 'member')) {
      throw new ForbiddenException('บรรณารักษ์แก้ไขได้แค่บัญชีสมาชิกเท่านั้น');
    }
    if (editor.userId === targetId && role !== target.role) {
      throw new ForbiddenException('เปลี่ยนบทบาทของตัวเองไม่ได้');
    }

    // เว้นรหัสผ่านว่าง = ใช้รหัสเดิม
    const passwordHash = changes.password ? await bcrypt.hash(changes.password, 10) : null;
    return this.usersRepository.update(targetId, fullName, role, passwordHash);
  }

  async getAllUsers() {
    return this.usersRepository.findAll();
  }
}