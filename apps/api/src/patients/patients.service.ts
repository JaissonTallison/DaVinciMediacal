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
    return this.prisma.patient.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          ...(digits.length > 0
            ? [
                { cpf: { contains: digits } },
                { susNumber: { contains: digits } },
              ]
            : []),
        ],
      },
      orderBy: { name: 'asc' },
      take: 20,
      include: { encounters: latestEncounter },
    });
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
