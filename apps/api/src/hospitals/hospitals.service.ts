import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { buildPaginatedResult, parsePagination } from '../common/pagination.js';
import { CreateHospitalDto } from './dto/create-hospital.dto.js';
import { UpdateHospitalDto } from './dto/update-hospital.dto.js';

@Injectable()
export class HospitalsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(page?: string, pageSize?: string) {
    const pagination = parsePagination(page, pageSize);
    const [items, total] = await Promise.all([
      this.prisma.hospital.findMany({
        orderBy: { name: 'asc' },
        skip: pagination.skip,
        take: pagination.take,
      }),
      this.prisma.hospital.count(),
    ]);
    return buildPaginatedResult(items, total, pagination);
  }

  private async findById(id: string) {
    const hospital = await this.prisma.hospital.findUnique({ where: { id } });
    if (!hospital) {
      throw new NotFoundException('Hospital não encontrado');
    }
    return hospital;
  }

  async create(dto: CreateHospitalDto) {
    if (dto.cnpj) {
      const existing = await this.prisma.hospital.findUnique({
        where: { cnpj: dto.cnpj },
      });
      if (existing) {
        throw new ConflictException('Já existe um hospital com este CNPJ');
      }
    }
    if (dto.cnes) {
      const existing = await this.prisma.hospital.findUnique({
        where: { cnes: dto.cnes },
      });
      if (existing) {
        throw new ConflictException('Já existe um hospital com este CNES');
      }
    }
    return this.prisma.hospital.create({ data: dto });
  }

  async update(id: string, dto: UpdateHospitalDto) {
    await this.findById(id);

    if (dto.cnpj) {
      const existing = await this.prisma.hospital.findUnique({
        where: { cnpj: dto.cnpj },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Já existe um hospital com este CNPJ');
      }
    }
    if (dto.cnes) {
      const existing = await this.prisma.hospital.findUnique({
        where: { cnes: dto.cnes },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Já existe um hospital com este CNES');
      }
    }

    return this.prisma.hospital.update({ where: { id }, data: dto });
  }
}
