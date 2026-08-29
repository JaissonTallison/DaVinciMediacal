import {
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
import { PharmacyService } from './pharmacy.service.js';

@Controller('pharmacy')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PharmacyController {
  constructor(private readonly pharmacyService: PharmacyService) {}

  @Get('queue')
  queue() {
    return this.pharmacyService.queue();
  }

  @Get('history')
  history(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.pharmacyService.history(page, pageSize);
  }

  @Post('prescriptions/:id/dispense')
  @Roles('FARMACEUTICO')
  dispense(@Param('id') id: string, @Req() req: Request) {
    const payload = req.user as JwtPayload;
    return this.pharmacyService.dispense(id, payload.sub);
  }
}
