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
import { CompleteTriageDto } from './dto/complete-triage.dto.js';

@Injectable()
export class TriageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encounters: EncountersService,
  ) {}

  async queue() {
    const encounters = await this.prisma.encounter.findMany({
      where: { status: 'AGUARDANDO_TRIAGEM' },
      include: ENCOUNTER_DETAIL_INCLUDE,
      orderBy: { arrivedAt: 'asc' },
    });
    return encounters.map((e) => this.encounters.serializeSummary(e));
  }

  async start(encounterId: string, professionalId: string) {
    const encounter = await this.prisma.encounter.findUnique({
      where: { id: encounterId },
    });
    if (!encounter) {
      throw new NotFoundException('Atendimento não encontrado');
    }
    if (encounter.status !== 'AGUARDANDO_TRIAGEM') {
      throw new BadRequestException('Paciente não está aguardando triagem');
    }

    await this.prisma.triage.create({
      data: { encounterId, professionalId },
    });
    await this.encounters.recordStatusChange(encounterId, 'EM_TRIAGEM');

    return { id: encounterId, status: 'EM_TRIAGEM' };
  }

  async complete(encounterId: string, dto: CompleteTriageDto) {
    const encounter = await this.prisma.encounter.findUnique({
      where: { id: encounterId },
      include: { triage: true },
    });
    if (!encounter) {
      throw new NotFoundException('Atendimento não encontrado');
    }
    if (encounter.status !== 'EM_TRIAGEM' || !encounter.triage) {
      throw new BadRequestException('Paciente não está em triagem');
    }

    await this.prisma.triage.update({
      where: { encounterId },
      data: {
        riskLevel: dto.riskLevel,
        notes: dto.notes,
        completedAt: new Date(),
      },
    });
    await this.encounters.recordStatusChange(
      encounterId,
      'AGUARDANDO_ATENDIMENTO',
    );

    return { id: encounterId, status: 'AGUARDANDO_ATENDIMENTO' };
  }

  async history() {
    const encounters = await this.prisma.encounter.findMany({
      where: { triage: { completedAt: { not: null } } },
      include: ENCOUNTER_DETAIL_INCLUDE,
      orderBy: { arrivedAt: 'desc' },
      take: 100,
    });
    return encounters.map((e) => this.encounters.serializeDetail(e));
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
}
