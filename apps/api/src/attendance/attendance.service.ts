import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ENCOUNTER_DETAIL_INCLUDE,
  EncountersService,
} from '../encounters/encounters.service.js';
import { CompleteAttendanceDto } from './dto/complete-attendance.dto.js';

@Injectable()
export class AttendanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encounters: EncountersService,
  ) {}

  async queue() {
    const encounters = await this.prisma.encounter.findMany({
      where: { status: 'AGUARDANDO_ATENDIMENTO' },
      include: ENCOUNTER_DETAIL_INCLUDE,
      orderBy: { arrivedAt: 'asc' },
    });
    return encounters.map((e) => this.encounters.serializeSummary(e));
  }

  async detail(encounterId: string) {
    const encounter = await this.prisma.encounter.findUnique({
      where: { id: encounterId },
      include: ENCOUNTER_DETAIL_INCLUDE,
    });
    if (!encounter) {
      throw new NotFoundException('Atendimento não encontrado');
    }
    return this.encounters.serializeDetail(encounter);
  }

  async start(encounterId: string, professionalId: string) {
    const encounter = await this.prisma.encounter.findUnique({
      where: { id: encounterId },
    });
    if (!encounter) {
      throw new NotFoundException('Atendimento não encontrado');
    }
    if (encounter.status !== 'AGUARDANDO_ATENDIMENTO') {
      throw new BadRequestException('Paciente não está aguardando atendimento');
    }

    await this.prisma.consultation.create({
      data: { encounterId, professionalId },
    });
    await this.encounters.recordStatusChange(encounterId, 'EM_ATENDIMENTO');

    return { id: encounterId, status: 'EM_ATENDIMENTO' };
  }

  async complete(encounterId: string, dto: CompleteAttendanceDto) {
    const encounter = await this.prisma.encounter.findUnique({
      where: { id: encounterId },
      include: { consultation: true },
    });
    if (!encounter) {
      throw new NotFoundException('Atendimento não encontrado');
    }
    if (encounter.status !== 'EM_ATENDIMENTO' || !encounter.consultation) {
      throw new BadRequestException('Paciente não está em atendimento');
    }

    await this.prisma.consultation.update({
      where: { encounterId },
      data: {
        notes: dto.notes,
        outcome: dto.outcome,
        completedAt: new Date(),
      },
    });

    if (dto.outcome === 'ALTA') {
      await this.encounters.recordStatusChange(encounterId, 'FINALIZADO');
    } else if (dto.outcome === 'OBSERVACAO') {
      await this.prisma.observation.create({ data: { encounterId } });
      await this.encounters.recordStatusChange(encounterId, 'EM_OBSERVACAO');
    } else {
      if (!dto.requestedWard) {
        throw new BadRequestException(
          'Informe a ala solicitada para a internação',
        );
      }
      await this.prisma.internmentRequest.create({
        data: {
          encounterId,
          requestedWard: dto.requestedWard,
          reportContent: dto.reportContent,
        },
      });
      await this.encounters.recordStatusChange(
        encounterId,
        'AGUARDANDO_INTERNACAO',
      );
    }

    return { id: encounterId, outcome: dto.outcome };
  }

  async myHistory(professionalId: string) {
    const encounters = await this.prisma.encounter.findMany({
      where: {
        consultation: { professionalId, completedAt: { not: null } },
      },
      include: ENCOUNTER_DETAIL_INCLUDE,
      orderBy: { arrivedAt: 'desc' },
      take: 100,
    });
    return encounters.map((e) => this.encounters.serializeDetail(e));
  }
}
