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
import { buildPaginatedResult, parsePagination } from '../common/pagination.js';
import { CompleteTriageDto } from './dto/complete-triage.dto.js';

@Injectable()
export class TriageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encounters: EncountersService,
  ) {}

  async queue() {
    const encounters = await this.prisma.encounter.findMany({
      where: { status: { in: ['AGUARDANDO_TRIAGEM', 'EM_TRIAGEM'] } },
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

    await this.prisma.$transaction(async (tx) => {
      await this.encounters.transitionStatus(
        tx,
        encounterId,
        ['AGUARDANDO_TRIAGEM'],
        'EM_TRIAGEM',
      );
      await tx.triage.create({ data: { encounterId, professionalId } });
    });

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
    if (!encounter.triage) {
      throw new BadRequestException('Triagem não foi iniciada');
    }

    if (dto.professionalId) {
      const professional = await this.prisma.user.findUnique({
        where: { id: dto.professionalId },
      });
      if (!professional) {
        throw new BadRequestException(
          'Profissional responsável não encontrado',
        );
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await this.encounters.transitionStatus(
        tx,
        encounterId,
        ['EM_TRIAGEM'],
        'AGUARDANDO_ATENDIMENTO',
      );
      await tx.triage.update({
        where: { encounterId },
        data: {
          professionalId: dto.professionalId,
          riskLevel: dto.riskLevel,
          chiefComplaint: dto.chiefComplaint,
          bloodPressure: dto.bloodPressure,
          temperature: dto.temperature,
          heartRate: dto.heartRate,
          respiratoryRate: dto.respiratoryRate,
          oxygenSaturation: dto.oxygenSaturation,
          weight: dto.weight,
          height: dto.height,
          allergies: dto.allergies,
          notes: dto.notes,
          completedAt: new Date(),
        },
      });
    });

    return { id: encounterId, status: 'AGUARDANDO_ATENDIMENTO' };
  }

  async history(page?: string, pageSize?: string) {
    const pagination = parsePagination(page, pageSize);
    const where = { triage: { completedAt: { not: null } } };
    const [encounters, total] = await Promise.all([
      this.prisma.encounter.findMany({
        where,
        include: ENCOUNTER_DETAIL_INCLUDE,
        orderBy: { arrivedAt: 'desc' },
        skip: pagination.skip,
        take: pagination.take,
      }),
      this.prisma.encounter.count({ where }),
    ]);
    return buildPaginatedResult(
      encounters.map((e) => this.encounters.serializeDetail(e)),
      total,
      pagination,
    );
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
