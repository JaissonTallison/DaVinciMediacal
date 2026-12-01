import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import type { JwtPayload } from '../auth/types/jwt-payload.type.js';
import { RegisterArrivalDto } from './dto/register-arrival.dto.js';
import { ReceptionService } from './reception.service.js';

@Controller('reception')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReceptionController {
  constructor(private readonly receptionService: ReceptionService) {}

  @Get('queue')
  queue() {
    return this.receptionService.queue();
  }

  @Post('arrivals')
  @Roles('RECEPCIONISTA')
  registerArrival(@Body() dto: RegisterArrivalDto, @Req() req: Request) {
    const payload = req.user as JwtPayload;
    return this.receptionService.registerArrival(dto, payload.role);
  }

  @Post(':encounterId/start-triage')
  @Roles('RECEPCIONISTA')
  startTriage(@Param('encounterId') encounterId: string) {
    return this.receptionService.startTriage(encounterId);
  }
}
