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
import { CreateNoteDto } from './dto/create-note.dto.js';

@Injectable()
export class ObservationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encounters: EncountersService,
  ) {}

  async list(page?: string, pageSize?: string) {
    const pagination = parsePagination(page, pageSize);
    const where = { status: 'EM_OBSERVACAO' as const };
    const [encounters, total] = await Promise.all([
      this.prisma.encounter.findMany({
        where,
        include: ENCOUNTER_DETAIL_INCLUDE,
        orderBy: { arrivedAt: 'asc' },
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

  private async requireObservation(encounterId: string) {
    const encounter = await this.prisma.encounter.findUnique({
      where: { id: encounterId },
      include: { observation: true },
    });
    if (!encounter || !encounter.observation) {
      throw new NotFoundException('Observação não encontrada');
    }
    return encounter;
  }

  async addNote(encounterId: string, authorId: string, dto: CreateNoteDto) {
    const encounter = await this.requireObservation(encounterId);
    if (encounter.status !== 'EM_OBSERVACAO' || !encounter.observation) {
      throw new BadRequestException('Paciente não está em observação');
    }

    await this.prisma.observationNote.create({
      data: {
        observationId: encounter.observation.id,
        authorId,
        content: dto.content,
      },
    });

    return this.detail(encounterId);
  }

  async discharge(encounterId: string) {
    const encounter = await this.requireObservation(encounterId);
    if (!encounter.observation) {
      throw new BadRequestException('Paciente não está em observação');
    }

    await this.prisma.$transaction(async (tx) => {
      await this.encounters.transitionStatus(
        tx,
        encounterId,
        ['EM_OBSERVACAO'],
        'FINALIZADO',
      );
      await tx.observation.update({
        where: { encounterId },
        data: { dischargedAt: new Date() },
      });
    });

    return { id: encounterId, status: 'FINALIZADO' };
  }
}
