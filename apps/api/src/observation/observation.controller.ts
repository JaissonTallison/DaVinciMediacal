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
import { CreateNoteDto } from './dto/create-note.dto.js';
import { ObservationService } from './observation.service.js';

@Controller('observation')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ObservationController {
  constructor(private readonly observationService: ObservationService) {}

  @Get()
  list(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.observationService.list(page, pageSize);
  }

  @Get(':encounterId')
  detail(@Param('encounterId') encounterId: string) {
    return this.observationService.detail(encounterId);
  }

  @Post(':encounterId/notes')
  @Roles('MEDICO', 'ENFERMEIRO')
  addNote(
    @Param('encounterId') encounterId: string,
    @Body() dto: CreateNoteDto,
    @Req() req: Request,
  ) {
    const payload = req.user as JwtPayload;
    return this.observationService.addNote(encounterId, payload.sub, dto);
  }

  @Post(':encounterId/discharge')
  @Roles('MEDICO')
  discharge(@Param('encounterId') encounterId: string) {
    return this.observationService.discharge(encounterId);
  }
}
