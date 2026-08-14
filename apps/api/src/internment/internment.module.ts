import { Module } from '@nestjs/common';
import { InternmentController } from './internment.controller.js';
import { InternmentService } from './internment.service.js';

@Module({
  controllers: [InternmentController],
  providers: [InternmentService],
})
export class InternmentModule {}
