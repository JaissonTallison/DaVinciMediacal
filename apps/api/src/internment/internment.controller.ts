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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { JwtPayload } from '../auth/types/jwt-payload.type.js';
import { CreateNoteDto } from '../observation/dto/create-note.dto.js';
import { InternmentService } from './internment.service.js';

@Controller('internment')
@UseGuards(JwtAuthGuard)
export class InternmentController {
  constructor(private readonly internmentService: InternmentService) {}

  @Get()
  list() {
    return this.internmentService.list();
  }

  @Get(':encounterId')
  detail(@Param('encounterId') encounterId: string) {
    return this.internmentService.detail(encounterId);
  }

  @Post(':encounterId/notes')
  addNote(
    @Param('encounterId') encounterId: string,
    @Body() dto: CreateNoteDto,
    @Req() req: Request,
  ) {
    const payload = req.user as JwtPayload;
    return this.internmentService.addNote(encounterId, payload.sub, dto);
  }

  @Post(':encounterId/resolve')
  resolve(@Param('encounterId') encounterId: string) {
    return this.internmentService.resolve(encounterId);
  }
}
