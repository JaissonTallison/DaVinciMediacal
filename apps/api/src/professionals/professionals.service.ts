import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { buildPaginatedResult, parsePagination } from '../common/pagination.js';
import { CreateProfessionalDto } from './dto/create-professional.dto.js';
import { UpdateProfessionalDto } from './dto/update-professional.dto.js';

function normalizeSearchTerm(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

@Injectable()
export class ProfessionalsService {
  constructor(private readonly prisma: PrismaService) {}

  async staffPicker(cargo?: string) {
    return this.prisma.professional.findMany({
      where: { active: true, ...(cargo ? { cargo } : {}) },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  async list(
    q?: string,
    cargo?: string,
    status?: string,
    page?: string,
    pageSize?: string,
  ) {
    const pagination = parsePagination(page, pageSize);
    const where: {
      cargo?: string;
      active?: boolean;
    } = {};
    if (cargo) where.cargo = cargo;
    if (status === 'active') where.active = true;
    if (status === 'inactive') where.active = false;

    if (!q || q.trim().length === 0) {
      const [items, total] = await Promise.all([
        this.prisma.professional.findMany({
          where,
          include: { hospital: true },
          orderBy: { name: 'asc' },
          skip: pagination.skip,
          take: pagination.take,
        }),
        this.prisma.professional.count({ where }),
      ]);
      return buildPaginatedResult(items, total, pagination);
    }

    const digits = q.replace(/\D/g, '');
    const normalizedQuery = normalizeSearchTerm(q);

    // Filtered in application code so the match is accent-insensitive,
    // same reasoning as patients.service.ts's name search.
    const candidates = await this.prisma.professional.findMany({
      where,
      include: { hospital: true },
      orderBy: { name: 'asc' },
    });

    const matches = candidates.filter(
      (p) =>
        normalizeSearchTerm(p.name).includes(normalizedQuery) ||
        (digits.length > 0 && !!p.cpf?.includes(digits)),
    );

    const items = matches.slice(
      pagination.skip,
      pagination.skip + pagination.take,
    );
    return buildPaginatedResult(items, matches.length, pagination);
  }

  async cargos() {
    const rows = await this.prisma.professional.findMany({
      distinct: ['cargo'],
      select: { cargo: true },
      orderBy: { cargo: 'asc' },
    });
    return rows.map((r) => r.cargo);
  }

  private async findById(id: string) {
    const professional = await this.prisma.professional.findUnique({
      where: { id },
    });
    if (!professional) {
      throw new NotFoundException('Profissional não encontrado');
    }
    return professional;
  }

  async create(dto: CreateProfessionalDto) {
    if (dto.cpf) {
      const existing = await this.prisma.professional.findUnique({
        where: { cpf: dto.cpf },
      });
      if (existing) {
        throw new ConflictException('Já existe um profissional com este CPF');
      }
    }
    return this.prisma.professional.create({
      data: {
        name: dto.name,
        cpf: dto.cpf,
        rg: dto.rg,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
        cargo: dto.cargo,
        hospitalId: dto.hospitalId,
        council: dto.council,
        councilNumber: dto.councilNumber,
        specialty: dto.specialty,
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
      include: { hospital: true },
    });
  }

  async update(id: string, dto: UpdateProfessionalDto) {
    await this.findById(id);

    if (dto.cpf) {
      const existing = await this.prisma.professional.findUnique({
        where: { cpf: dto.cpf },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Já existe um profissional com este CPF');
      }
    }

    return this.prisma.professional.update({
      where: { id },
      data: {
        name: dto.name,
        cpf: dto.cpf,
        rg: dto.rg,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
        cargo: dto.cargo,
        hospitalId: dto.hospitalId,
        council: dto.council,
        councilNumber: dto.councilNumber,
        specialty: dto.specialty,
        phone: dto.phone,
        email: dto.email,
        cep: dto.cep,
        street: dto.street,
        number: dto.number,
        complement: dto.complement,
        neighborhood: dto.neighborhood,
        city: dto.city,
        state: dto.state,
        active: dto.active,
      },
      include: { hospital: true },
    });
  }
}
