import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import type { JwtPayload } from '../auth/types/jwt-payload.type.js';
import { DentalService } from './dental.service.js';
import { RegisterDentalArrivalDto } from './dto/register-dental-arrival.dto.js';
import { CreateDentalAppointmentDto } from './dto/create-dental-appointment.dto.js';
import { CompleteDentalEncounterDto } from './dto/complete-dental-encounter.dto.js';

@Controller('dental')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DentalController {
  constructor(private readonly dentalService: DentalService) {}

  @Get('queue')
  queue() {
    return this.dentalService.queue();
  }

  @Get('history')
  history(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.dentalService.history(page, pageSize);
  }

  @Get('appointments')
  listAppointments(@Query('date') date?: string) {
    return this.dentalService.listAppointments(date);
  }

  @Post('appointments')
  @Roles('RECEPCIONISTA', 'GESTOR', 'ADMIN')
  createAppointment(@Body() dto: CreateDentalAppointmentDto) {
    return this.dentalService.createAppointment(dto);
  }

  @Post('appointments/:id/cancel')
  @Roles('RECEPCIONISTA', 'GESTOR', 'ADMIN')
  cancelAppointment(@Param('id') id: string) {
    return this.dentalService.cancelAppointment(id);
  }

  @Post('appointments/:id/checkin')
  @Roles('RECEPCIONISTA', 'GESTOR', 'ADMIN')
  checkIn(@Param('id') id: string) {
    return this.dentalService.checkIn(id);
  }

  @Post('arrivals')
  @Roles('RECEPCIONISTA', 'GESTOR', 'ADMIN')
  registerArrival(@Body() dto: RegisterDentalArrivalDto) {
    return this.dentalService.registerArrival(dto);
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.dentalService.detail(id);
  }

  @Post(':id/start')
  @Roles('DENTISTA')
  start(@Param('id') id: string, @Req() req: Request) {
    const payload = req.user as JwtPayload;
    return this.dentalService.start(id, payload.sub);
  }

  @Post(':id/complete')
  @Roles('DENTISTA')
  complete(@Param('id') id: string, @Body() dto: CompleteDentalEncounterDto) {
    return this.dentalService.complete(id, dto);
  }
}
