import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { DayOfWeek } from '../../generated/prisma/client.js';
import { CreateScheduleBlockDto } from './dto/create-schedule-block.dto.js';

const DAY_ORDER: Record<DayOfWeek, number> = {
  SEGUNDA: 0,
  TERCA: 1,
  QUARTA: 2,
  QUINTA: 3,
  SEXTA: 4,
  SABADO: 5,
  DOMINGO: 6,
};

@Injectable()
export class SchedulesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(professionalId?: string) {
    const blocks = await this.prisma.scheduleBlock.findMany({
      where: professionalId ? { professionalId } : undefined,
      include: { professional: { select: { id: true, name: true } } },
    });
    return blocks.sort(
      (a, b) =>
        DAY_ORDER[a.dayOfWeek] - DAY_ORDER[b.dayOfWeek] ||
        a.startTime.localeCompare(b.startTime),
    );
  }

  create(dto: CreateScheduleBlockDto) {
    return this.prisma.scheduleBlock.create({
      data: {
        professionalId: dto.professionalId,
        dayOfWeek: dto.dayOfWeek as DayOfWeek,
        startTime: dto.startTime,
        endTime: dto.endTime,
      },
      include: { professional: { select: { id: true, name: true } } },
    });
  }

  async remove(id: string) {
    const block = await this.prisma.scheduleBlock.findUnique({
      where: { id },
    });
    if (!block) {
      throw new NotFoundException('Horário não encontrado');
    }
    await this.prisma.scheduleBlock.delete({ where: { id } });
    return { id };
  }
}
