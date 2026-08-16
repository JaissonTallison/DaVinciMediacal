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
import { CreateNoteDto } from '../observation/dto/create-note.dto.js';

@Injectable()
export class InternmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encounters: EncountersService,
  ) {}

  async list() {
    const encounters = await this.prisma.encounter.findMany({
      where: { status: 'AGUARDANDO_INTERNACAO' },
      include: ENCOUNTER_DETAIL_INCLUDE,
      orderBy: { arrivedAt: 'asc' },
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

    // Atomic conditional update — guards against resolving the same
    // pendency twice from two concurrent requests.
    const result = await this.prisma.internmentRequest.updateMany({
      where: { encounterId, status: 'PENDENTE' },
      data: { status: 'RESOLVIDO', resolvedAt: new Date() },
    });
    if (result.count === 0) {
      throw new BadRequestException('Pendência já resolvida');
    }

    return this.detail(encounterId);
  }
}
