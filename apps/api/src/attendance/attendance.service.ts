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
import { CompleteAttendanceDto } from './dto/complete-attendance.dto.js';

@Injectable()
export class AttendanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encounters: EncountersService,
  ) {}

  async queue() {
    const encounters = await this.prisma.encounter.findMany({
      where: { status: { in: ['AGUARDANDO_ATENDIMENTO', 'EM_ATENDIMENTO'] } },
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

    await this.prisma.$transaction(async (tx) => {
      await this.encounters.transitionStatus(
        tx,
        encounterId,
        ['AGUARDANDO_ATENDIMENTO'],
        'EM_ATENDIMENTO',
      );
      await tx.consultation.create({ data: { encounterId, professionalId } });
    });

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
    if (!encounter.consultation) {
      throw new BadRequestException('Atendimento não foi iniciado');
    }
    if (dto.outcome === 'INTERNACAO' && !dto.requestedWard) {
      throw new BadRequestException(
        'Informe a ala solicitada para a internação',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      const nextStatus =
        dto.outcome === 'ALTA'
          ? 'FINALIZADO'
          : dto.outcome === 'OBSERVACAO'
            ? 'EM_OBSERVACAO'
            : 'AGUARDANDO_INTERNACAO';

      await this.encounters.transitionStatus(
        tx,
        encounterId,
        ['EM_ATENDIMENTO'],
        nextStatus,
      );

      const consultation = await tx.consultation.update({
        where: { encounterId },
        data: {
          notes: dto.notes,
          diagnosisCid: dto.diagnosisCid,
          outcome: dto.outcome,
          completedAt: new Date(),
        },
      });

      if (dto.medications?.length) {
        await tx.prescriptionItem.createMany({
          data: dto.medications.map((item) => ({
            consultationId: consultation.id,
            medication: item.medication,
            route: item.route,
            dosage: item.dosage,
            quantity: item.quantity,
          })),
        });
      }

      if (dto.examRequests?.length) {
        await tx.examRequest.createMany({
          data: dto.examRequests.map((item) => ({
            consultationId: consultation.id,
            examName: item.examName,
            notes: item.notes,
          })),
        });
      }

      if (dto.certificate) {
        await tx.medicalCertificate.create({
          data: {
            consultationId: consultation.id,
            daysOff: dto.certificate.daysOff,
            cid: dto.certificate.cid,
            content: dto.certificate.content,
          },
        });
      }

      if (dto.outcome === 'OBSERVACAO') {
        await tx.observation.create({ data: { encounterId } });
      } else if (dto.outcome === 'INTERNACAO') {
        await tx.internmentRequest.create({
          data: {
            encounterId,
            requestedWard: dto.requestedWard!,
            reportContent: dto.reportContent,
          },
        });
      }
    });

    return { id: encounterId, outcome: dto.outcome };
  }

  async myHistory(professionalId: string, page?: string, pageSize?: string) {
    const pagination = parsePagination(page, pageSize);
    const where = {
      consultation: { professionalId, completedAt: { not: null } },
    };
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
}
