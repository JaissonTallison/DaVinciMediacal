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
import { CreateNoteDto } from '../observation/dto/create-note.dto.js';
import { InternmentService } from './internment.service.js';

@Controller('internment')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InternmentController {
  constructor(private readonly internmentService: InternmentService) {}

  @Get()
  list(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.internmentService.list(page, pageSize);
  }

  @Get(':encounterId')
  detail(@Param('encounterId') encounterId: string) {
    return this.internmentService.detail(encounterId);
  }

  @Post(':encounterId/notes')
  @Roles('MEDICO', 'GESTOR')
  addNote(
    @Param('encounterId') encounterId: string,
    @Body() dto: CreateNoteDto,
    @Req() req: Request,
  ) {
    const payload = req.user as JwtPayload;
    return this.internmentService.addNote(encounterId, payload.sub, dto);
  }

  @Post(':encounterId/resolve')
  @Roles('GESTOR')
  resolve(@Param('encounterId') encounterId: string) {
    return this.internmentService.resolve(encounterId);
  }
}
