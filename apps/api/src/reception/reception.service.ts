import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ENCOUNTER_DETAIL_INCLUDE,
  EncountersService,
} from '../encounters/encounters.service.js';
import { RegisterArrivalDto } from './dto/register-arrival.dto.js';

const MAX_BACKDATE_MS = 365 * 24 * 60 * 60 * 1000;

@Injectable()
export class ReceptionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encounters: EncountersService,
  ) {}

  async queue() {
    const encounters = await this.prisma.encounter.findMany({
      where: { status: 'RECEPCAO' },
      include: ENCOUNTER_DETAIL_INCLUDE,
      orderBy: { arrivedAt: 'asc' },
    });
    return encounters.map((e) => this.encounters.serializeSummary(e));
  }

  async registerArrival(dto: RegisterArrivalDto, role?: string) {
    const arrivedAt = this.resolveArrivedAt(dto.arrivedAt, role);

    const patient = await this.prisma.patient.findUnique({
      where: { id: dto.patientId },
    });
    if (!patient) {
      throw new NotFoundException('Paciente não encontrado');
    }

    const encounter = await this.prisma.$transaction(async (tx) => {
      const existingActive = await tx.encounter.findFirst({
        where: {
          patientId: dto.patientId,
          status: { notIn: ['FINALIZADO'] },
        },
      });
      if (existingActive) {
        throw new BadRequestException(
          'Paciente já possui um atendimento em andamento',
        );
      }

      const created = await tx.encounter.create({
        data: {
          patientId: dto.patientId,
          status: 'RECEPCAO',
          arrivalType: dto.arrivalType ?? 'ESPONTANEA',
          receptionNotes: dto.receptionNotes,
          ...(arrivedAt ? { arrivedAt } : {}),
        },
        include: ENCOUNTER_DETAIL_INCLUDE,
      });
      await tx.statusHistoryEntry.create({
        data: {
          encounterId: created.id,
          status: 'RECEPCAO',
          ...(arrivedAt ? { changedAt: arrivedAt } : {}),
        },
      });
      return created;
    });

    return this.encounters.serializeSummary(encounter);
  }

  private resolveArrivedAt(value: string | undefined, role?: string) {
    if (!value) return undefined;
    if (role !== 'ADMIN') {
      throw new ForbiddenException(
        'Somente administradores podem registrar chegadas retroativas.',
      );
    }
    const date = new Date(value);
    const now = Date.now();
    if (date.getTime() > now + 60_000) {
      throw new BadRequestException(
        'A data de chegada não pode estar no futuro.',
      );
    }
    if (now - date.getTime() > MAX_BACKDATE_MS) {
      throw new BadRequestException(
        'A data de chegada não pode ser anterior a 365 dias.',
      );
    }
    return date;
  }

  async startTriage(encounterId: string) {
    const encounter = await this.prisma.encounter.findUnique({
      where: { id: encounterId },
    });
    if (!encounter) {
      throw new NotFoundException('Atendimento não encontrado');
    }

    await this.prisma.$transaction((tx) =>
      this.encounters.transitionStatus(
        tx,
        encounterId,
        ['RECEPCAO'],
        'AGUARDANDO_TRIAGEM',
      ),
    );

    return { id: encounterId, status: 'AGUARDANDO_TRIAGEM' };
  }
}
