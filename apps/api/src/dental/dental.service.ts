import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { buildPaginatedResult, parsePagination } from '../common/pagination.js';
import { RegisterDentalArrivalDto } from './dto/register-dental-arrival.dto.js';
import { CreateDentalAppointmentDto } from './dto/create-dental-appointment.dto.js';
import { CompleteDentalEncounterDto } from './dto/complete-dental-encounter.dto.js';

const ENCOUNTER_INCLUDE = {
  patient: true,
  dentist: true,
} as const;

const APPOINTMENT_INCLUDE = {
  patient: true,
  dentist: true,
} as const;

type EncounterWithRelations = {
  id: string;
  patientId: string;
  patient: unknown;
  demandType: string;
  status: string;
  reason: string | null;
  arrivedAt: Date;
  startedAt: Date | null;
  completedAt: Date | null;
  dentistId: string | null;
  dentist: { name: string } | null;
  procedure: string | null;
  teeth: string | null;
  notes: string | null;
};

type AppointmentWithRelations = {
  id: string;
  patientId: string;
  patient: unknown;
  dentistId: string | null;
  dentist: { id: string; name: string } | null;
  scheduledAt: Date;
  notes: string | null;
  status: string;
  encounterId: string | null;
};

@Injectable()
export class DentalService {
  constructor(private readonly prisma: PrismaService) {}

  private serializeEncounter(e: EncounterWithRelations) {
    return {
      id: e.id,
      patientId: e.patientId,
      patient: e.patient,
      demandType: e.demandType,
      status: e.status,
      reason: e.reason,
      arrivedAt: e.arrivedAt,
      startedAt: e.startedAt,
      completedAt: e.completedAt,
      dentistId: e.dentistId,
      dentistName: e.dentist?.name ?? null,
      procedure: e.procedure,
      teeth: e.teeth,
      notes: e.notes,
    };
  }

  private serializeAppointment(a: AppointmentWithRelations) {
    return {
      id: a.id,
      patientId: a.patientId,
      patient: a.patient,
      dentistId: a.dentistId,
      dentistName: a.dentist?.name ?? null,
      scheduledAt: a.scheduledAt,
      notes: a.notes,
      status: a.status,
      encounterId: a.encounterId,
    };
  }

  async queue() {
    const encounters = await this.prisma.dentalEncounter.findMany({
      where: { status: { in: ['AGUARDANDO', 'EM_ATENDIMENTO'] } },
      include: ENCOUNTER_INCLUDE,
      orderBy: { arrivedAt: 'asc' },
    });
    return encounters.map((e) => this.serializeEncounter(e));
  }

  async registerArrival(dto: RegisterDentalArrivalDto) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: dto.patientId },
    });
    if (!patient) {
      throw new NotFoundException('Paciente não encontrado');
    }

    const encounter = await this.prisma.dentalEncounter.create({
      data: {
        patientId: dto.patientId,
        demandType: 'LIVRE',
        reason: dto.reason,
      },
      include: ENCOUNTER_INCLUDE,
    });
    return this.serializeEncounter(encounter);
  }

  async listAppointments(date?: string) {
    const where = date
      ? {
          scheduledAt: {
            gte: new Date(`${date}T00:00:00.000Z`),
            lt: new Date(`${date}T23:59:59.999Z`),
          },
        }
      : {};
    const appointments = await this.prisma.dentalAppointment.findMany({
      where,
      include: APPOINTMENT_INCLUDE,
      orderBy: { scheduledAt: 'asc' },
    });
    return appointments.map((a) => this.serializeAppointment(a));
  }

  async createAppointment(dto: CreateDentalAppointmentDto) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: dto.patientId },
    });
    if (!patient) {
      throw new NotFoundException('Paciente não encontrado');
    }
    if (dto.dentistId) {
      const dentist = await this.prisma.professional.findUnique({
        where: { id: dto.dentistId },
      });
      if (!dentist) {
        throw new NotFoundException('Dentista não encontrado');
      }
    }

    const appointment = await this.prisma.dentalAppointment.create({
      data: {
        patientId: dto.patientId,
        dentistId: dto.dentistId,
        scheduledAt: new Date(dto.scheduledAt),
        notes: dto.notes,
      },
      include: APPOINTMENT_INCLUDE,
    });
    return this.serializeAppointment(appointment);
  }

  async cancelAppointment(id: string) {
    const result = await this.prisma.dentalAppointment.updateMany({
      where: { id, status: 'AGENDADO' },
      data: { status: 'CANCELADO' },
    });
    if (result.count === 0) {
      throw new BadRequestException(
        'Agendamento não encontrado ou já processado',
      );
    }
    return { id, status: 'CANCELADO' };
  }

  async checkIn(appointmentId: string) {
    const appointment = await this.prisma.dentalAppointment.findUnique({
      where: { id: appointmentId },
    });
    if (!appointment) {
      throw new NotFoundException('Agendamento não encontrado');
    }
    if (appointment.status !== 'AGENDADO') {
      throw new BadRequestException('Agendamento já foi processado');
    }

    const encounter = await this.prisma.$transaction(async (tx) => {
      const created = await tx.dentalEncounter.create({
        data: {
          patientId: appointment.patientId,
          demandType: 'AGENDADA',
          reason: appointment.notes,
        },
      });
      await tx.dentalAppointment.update({
        where: { id: appointmentId },
        data: { status: 'ATENDIDO', encounterId: created.id },
      });
      return created;
    });

    const full = await this.prisma.dentalEncounter.findUniqueOrThrow({
      where: { id: encounter.id },
      include: ENCOUNTER_INCLUDE,
    });
    return this.serializeEncounter(full);
  }

  async start(id: string, dentistId: string) {
    const result = await this.prisma.dentalEncounter.updateMany({
      where: { id, status: 'AGUARDANDO' },
      data: { status: 'EM_ATENDIMENTO', startedAt: new Date(), dentistId },
    });
    if (result.count === 0) {
      throw new BadRequestException(
        'O paciente não está mais aguardando atendimento',
      );
    }
    return { id, status: 'EM_ATENDIMENTO' };
  }

  async complete(id: string, dto: CompleteDentalEncounterDto) {
    const result = await this.prisma.dentalEncounter.updateMany({
      where: { id, status: 'EM_ATENDIMENTO' },
      data: {
        status: 'FINALIZADO',
        completedAt: new Date(),
        procedure: dto.procedure,
        teeth: dto.teeth,
        notes: dto.notes,
      },
    });
    if (result.count === 0) {
      throw new BadRequestException('Atendimento não está em andamento');
    }
    return { id, status: 'FINALIZADO' };
  }

  async history(page?: string, pageSize?: string) {
    const pagination = parsePagination(page, pageSize);
    const where = { status: 'FINALIZADO' as const };
    const [items, total] = await Promise.all([
      this.prisma.dentalEncounter.findMany({
        where,
        include: ENCOUNTER_INCLUDE,
        orderBy: { completedAt: 'desc' },
        skip: pagination.skip,
        take: pagination.take,
      }),
      this.prisma.dentalEncounter.count({ where }),
    ]);
    return buildPaginatedResult(
      items.map((e) => this.serializeEncounter(e)),
      total,
      pagination,
    );
  }

  async detail(id: string) {
    const encounter = await this.prisma.dentalEncounter.findUnique({
      where: { id },
      include: ENCOUNTER_INCLUDE,
    });
    if (!encounter) {
      throw new NotFoundException('Atendimento não encontrado');
    }
    return this.serializeEncounter(encounter);
  }
}
