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
import { CreateNoteDto } from '../observation/dto/create-note.dto.js';

@Injectable()
export class InternmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encounters: EncountersService,
  ) {}

  async list(page?: string, pageSize?: string) {
    const pagination = parsePagination(page, pageSize);
    const where = { status: 'AGUARDANDO_INTERNACAO' as const };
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

  private async requireRequest(encounterId: string) {
    const encounter = await this.prisma.encounter.findUnique({
      where: { id: encounterId },
      include: { internmentRequest: true },
    });
    if (!encounter || !encounter.internmentRequest) {
      throw new NotFoundException('Solicitação de internação não encontrada');
    }
    return encounter;
  }

  async addNote(encounterId: string, authorId: string, dto: CreateNoteDto) {
    const encounter = await this.requireRequest(encounterId);
    if (!encounter.internmentRequest) {
      throw new BadRequestException('Solicitação inválida');
    }

    await this.prisma.internmentNote.create({
      data: {
        internmentRequestId: encounter.internmentRequest.id,
        authorId,
        content: dto.content,
      },
    });

    return this.detail(encounterId);
  }

  async resolve(encounterId: string) {
    await this.requireRequest(encounterId);

    await this.prisma.$transaction(async (tx) => {
      // Atomic conditional update — guards against resolving the same
      // pendency twice from two concurrent requests.
      const result = await tx.internmentRequest.updateMany({
        where: { encounterId, status: 'PENDENTE' },
        data: { status: 'RESOLVIDO', resolvedAt: new Date() },
      });
      if (result.count === 0) {
        throw new BadRequestException('Pendência já resolvida');
      }

      await this.encounters.transitionStatus(
        tx,
        encounterId,
        ['AGUARDANDO_INTERNACAO'],
        'FINALIZADO',
      );
    });

    return this.detail(encounterId);
  }
}
