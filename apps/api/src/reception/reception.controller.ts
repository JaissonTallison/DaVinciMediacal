import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RegisterArrivalDto } from './dto/register-arrival.dto.js';
import { ReceptionService } from './reception.service.js';

@Controller('reception')
@UseGuards(JwtAuthGuard)
export class ReceptionController {
  constructor(private readonly receptionService: ReceptionService) {}

  @Get('queue')
  queue() {
    return this.receptionService.queue();
  }

  @Post('arrivals')
  registerArrival(@Body() dto: RegisterArrivalDto) {
    return this.receptionService.registerArrival(dto);
  }

  @Post(':encounterId/start-triage')
  startTriage(@Param('encounterId') encounterId: string) {
    return this.receptionService.startTriage(encounterId);
  }
}
