import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { BorrowingsController } from './borrowings.controller';
import { BorrowingsService } from './borrowings.service';
import { BorrowingsRepository } from './borrowings.repository';

@Module({
  imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
  controllers: [BorrowingsController],
  providers: [BorrowingsService, BorrowingsRepository],
  exports: [BorrowingsService, BorrowingsRepository],
})
export class BorrowingsModule {}