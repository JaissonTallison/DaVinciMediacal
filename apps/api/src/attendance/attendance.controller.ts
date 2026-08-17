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
import { AttendanceService } from './attendance.service.js';
import { CompleteAttendanceDto } from './dto/complete-attendance.dto.js';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('queue')
  queue() {
    return this.attendanceService.queue();
  }

  @Get('my-history')
  myHistory(
    @Req() req: Request,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    const payload = req.user as JwtPayload;
    return this.attendanceService.myHistory(payload.sub, page, pageSize);
  }

  @Get(':encounterId')
  detail(@Param('encounterId') encounterId: string) {
    return this.attendanceService.detail(encounterId);
  }

  @Post(':encounterId/start')
  @Roles('MEDICO')
  start(@Param('encounterId') encounterId: string, @Req() req: Request) {
    const payload = req.user as JwtPayload;
    return this.attendanceService.start(encounterId, payload.sub);
  }

  @Post(':encounterId/complete')
  @Roles('MEDICO')
  complete(
    @Param('encounterId') encounterId: string,
    @Body() dto: CompleteAttendanceDto,
  ) {
    return this.attendanceService.complete(encounterId, dto);
  }
}
