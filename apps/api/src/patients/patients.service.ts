import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ENCOUNTER_DETAIL_INCLUDE,
  EncountersService,
} from '../encounters/encounters.service.js';
import { buildPaginatedResult, parsePagination } from '../common/pagination.js';
import { CreatePatientDto } from './dto/create-patient.dto.js';
import { UpdatePatientDto } from './dto/update-patient.dto.js';
import {
  SUS_LOOKUP_PROVIDER,
  type SusLookupProvider,
} from './sus-lookup.provider.js';

function normalizeSearchTerm(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function isValidCpf(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  const digits = cpf.split('').map(Number);
  for (const length of [9, 10]) {
    const sum = digits
      .slice(0, length)
      .reduce((acc, d, i) => acc + d * (length + 1 - i), 0);
    const check = ((sum * 10) % 11) % 10;
    if (check !== digits[length]) return false;
  }
  return true;
}

@Injectable()
export class PatientsService {
  private readonly logger = new Logger(PatientsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly encounters: EncountersService,
    @Inject(SUS_LOOKUP_PROVIDER)
    private readonly susLookup: SusLookupProvider,
  ) {}

  /**
   * Busca um CPF para agilizar o cadastro na recepção: primeiro na base local
   * (paciente já cadastrado) e, se não houver, na base externa do SUS, quando
   * configurada.
   */
  async lookupByCpf(rawCpf?: string) {
    const cpf = (rawCpf ?? '').replace(/\D/g, '');
    if (!isValidCpf(cpf)) {
      throw new BadRequestException('CPF inválido');
    }

    const patient = await this.prisma.patient.findUnique({ where: { cpf } });
    if (patient) {
      return { source: 'LOCAL' as const, patient };
    }

    if (this.susLookup.isEnabled()) {
      try {
        const data = await this.susLookup.findByCpf(cpf);
        if (data) {
          return {
            source: 'SUS' as const,
            sourceName: this.susLookup.sourceName,
            data: { ...data, cpf },
          };
        }
      } catch (error) {
        // Indisponibilidade da base externa não pode travar a recepção.
        this.logger.warn(
          `Falha na consulta ao ${this.susLookup.sourceName}: ${String(error)}`,
        );
        return { source: null, susUnavailable: true };
      }
    }

    return { source: null, susUnavailable: false };
  }

  async search(query?: string, page?: string, pageSize?: string) {
    const pagination = parsePagination(page, pageSize);
    const latestEncounter = {
      orderBy: { arrivedAt: 'desc' as const },
      take: 1,
      select: { status: true },
    };

    if (!query || query.trim().length === 0) {
      const [items, total] = await Promise.all([
        this.prisma.patient.findMany({
          orderBy: { createdAt: 'desc' },
          skip: pagination.skip,
          take: pagination.take,
          include: { encounters: latestEncounter },
        }),
        this.prisma.patient.count(),
      ]);
      return buildPaginatedResult(items, total, pagination);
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

    const matches = candidates.filter(
      (patient) =>
        normalizeSearchTerm(patient.name).includes(normalizedQuery) ||
        (digits.length > 0 && patient.cpf.includes(digits)) ||
        (digits.length > 0 && !!patient.susNumber?.includes(digits)),
    );

    const items = matches.slice(
      pagination.skip,
      pagination.skip + pagination.take,
    );
    return buildPaginatedResult(items, matches.length, pagination);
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
        motherName: dto.motherName,
        cpf: dto.cpf,
        rg: dto.rg,
        susNumber: dto.susNumber,
        medicalRecordNumber: dto.medicalRecordNumber,
        birthDate: new Date(dto.birthDate),
        sex: dto.sex,
        race: dto.race,
        phone: dto.phone,
        email: dto.email,
        cep: dto.cep,
        street: dto.street,
        number: dto.number,
        complement: dto.complement,
        neighborhood: dto.neighborhood,
        city: dto.city,
        state: dto.state,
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
        motherName: dto.motherName,
        cpf: dto.cpf,
        rg: dto.rg,
        susNumber: dto.susNumber,
        medicalRecordNumber: dto.medicalRecordNumber,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
        sex: dto.sex,
        race: dto.race,
        phone: dto.phone,
        email: dto.email,
        cep: dto.cep,
        street: dto.street,
        number: dto.number,
        complement: dto.complement,
        neighborhood: dto.neighborhood,
        city: dto.city,
        state: dto.state,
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
