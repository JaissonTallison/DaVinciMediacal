import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ENCOUNTER_DETAIL_INCLUDE,
  EncountersService,
} from '../encounters/encounters.service.js';
import { CreatePatientDto } from './dto/create-patient.dto.js';
import { UpdatePatientDto } from './dto/update-patient.dto.js';

function normalizeSearchTerm(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

@Injectable()
export class PatientsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encounters: EncountersService,
  ) {}

  async search(query?: string) {
    const latestEncounter = {
      orderBy: { arrivedAt: 'desc' as const },
      take: 1,
      select: { status: true },
    };

    if (!query || query.trim().length === 0) {
      return this.prisma.patient.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: { encounters: latestEncounter },
      });
    }

    const digits = query.replace(/\D/g, '');
    const normalizedQuery = normalizeSearchTerm(query);

    // Filtered in application code (not in SQL) so the match is accent-
    // insensitive — Postgres's `contains`/ILIKE does not fold accents
    // (e.g. searching "Joao" would otherwise miss "João").
    const candidates = await this.prisma.patient.findMany({
      orderBy: { name: 'asc' },
      include: { encounters: latestEncounter },
    });

    return candidates
      .filter(
        (patient) =>
          normalizeSearchTerm(patient.name).includes(normalizedQuery) ||
          (digits.length > 0 && patient.cpf.includes(digits)) ||
          (digits.length > 0 && !!patient.susNumber?.includes(digits)),
      )
      .slice(0, 20);
  }

  async create(dto: CreatePatientDto) {
    const existing = await this.prisma.patient.findUnique({
      where: { cpf: dto.cpf },
    });
    if (existing) {
      throw new ConflictException('Já existe um paciente com este CPF');
    }

    return this.prisma.patient.create({
      data: {
        name: dto.name,
        cpf: dto.cpf,
        susNumber: dto.susNumber,
        birthDate: new Date(dto.birthDate),
        phone: dto.phone,
      },
    });
  }

  async findById(id: string) {
    const patient = await this.prisma.patient.findUnique({ where: { id } });
    if (!patient) {
      throw new NotFoundException('Paciente não encontrado');
    }
    return patient;
  }

  async update(id: string, dto: UpdatePatientDto) {
    await this.findById(id);

    if (dto.cpf) {
      const existing = await this.prisma.patient.findUnique({
        where: { cpf: dto.cpf },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Já existe um paciente com este CPF');
      }
    }

    return this.prisma.patient.update({
      where: { id },
      data: {
        name: dto.name,
        cpf: dto.cpf,
        susNumber: dto.susNumber,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
        phone: dto.phone,
      },
    });
  }

  async history(id: string) {
    const patient = await this.findById(id);
    const encounters = await this.prisma.encounter.findMany({
      where: { patientId: id },
      include: ENCOUNTER_DETAIL_INCLUDE,
      orderBy: { arrivedAt: 'desc' },
    });

    return {
      ...patient,
      encounters: encounters.map((encounter) =>
        this.encounters.serializeDetail(encounter),
      ),
    };
  }
}
