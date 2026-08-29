import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CreateProfessionalDto } from './dto/create-professional.dto.js';
import { UpdateProfessionalDto } from './dto/update-professional.dto.js';
import { ProfessionalsService } from './professionals.service.js';

@Controller('professionals')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProfessionalsController {
  constructor(private readonly professionalsService: ProfessionalsService) {}

  @Get('staff-picker')
  staffPicker(@Query('cargo') cargo?: string) {
    return this.professionalsService.staffPicker(cargo);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR')
  list(
    @Query('q') q?: string,
    @Query('cargo') cargo?: string,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.professionalsService.list(q, cargo, status, page, pageSize);
  }

  @Get('cargos')
  @Roles('ADMIN', 'GESTOR')
  cargos() {
    return this.professionalsService.cargos();
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: CreateProfessionalDto) {
    return this.professionalsService.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN')
  update(@Param('id') id: string, @Body() dto: UpdateProfessionalDto) {
    return this.professionalsService.update(id, dto);
  }
}
