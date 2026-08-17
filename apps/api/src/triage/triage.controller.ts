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
import { CompleteTriageDto } from './dto/complete-triage.dto.js';
import { TriageService } from './triage.service.js';

@Controller('triage')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TriageController {
  constructor(private readonly triageService: TriageService) {}

  @Get('queue')
  queue() {
    return this.triageService.queue();
  }

  @Get('history')
  history(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.triageService.history(page, pageSize);
  }

  @Get(':encounterId')
  detail(@Param('encounterId') encounterId: string) {
    return this.triageService.detail(encounterId);
  }

  @Post(':encounterId/start')
  @Roles('ENFERMEIRO')
  start(@Param('encounterId') encounterId: string, @Req() req: Request) {
    const payload = req.user as JwtPayload;
    return this.triageService.start(encounterId, payload.sub);
  }

  @Post(':encounterId/complete')
  @Roles('ENFERMEIRO')
  complete(
    @Param('encounterId') encounterId: string,
    @Body() dto: CompleteTriageDto,
  ) {
    return this.triageService.complete(encounterId, dto);
  }
}
