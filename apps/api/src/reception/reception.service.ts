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
import { RegisterArrivalDto } from './dto/register-arrival.dto.js';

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

  async registerArrival(dto: RegisterArrivalDto) {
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
        },
        include: ENCOUNTER_DETAIL_INCLUDE,
      });
      await tx.statusHistoryEntry.create({
        data: { encounterId: created.id, status: 'RECEPCAO' },
      });
      return created;
    });

    return this.encounters.serializeSummary(encounter);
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
