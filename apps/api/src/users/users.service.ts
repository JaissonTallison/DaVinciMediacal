import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { UserRole } from '../../generated/prisma/client.js';
import { buildPaginatedResult, parsePagination } from '../common/pagination.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  create(data: { email: string; passwordHash: string; name: string }) {
    return this.prisma.user.create({ data });
  }

  private sanitize<
    T extends {
      id: string;
      email: string;
      name: string;
      role: UserRole;
      level: number;
      active: boolean;
      createdAt: Date;
      updatedAt: Date;
      professional?: { id: string; name: string } | null;
    },
  >(user: T) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      level: user.level,
      active: user.active,
      professional: user.professional
        ? { id: user.professional.id, name: user.professional.name }
        : null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async staffPicker(roles?: string[]) {
    const users = await this.prisma.user.findMany({
      where: {
        active: true,
        ...(roles?.length ? { role: { in: roles as UserRole[] } } : {}),
      },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
    return users;
  }

  async list(roles?: string[], q?: string, page?: string, pageSize?: string) {
    const pagination = parsePagination(page, pageSize);
    const where: {
      role?: { in: UserRole[] };
      OR?: Array<
        | { email: { contains: string; mode: 'insensitive' } }
        | { professional: { name: { contains: string; mode: 'insensitive' } } }
      >;
    } = {};
    if (roles?.length) where.role = { in: roles as UserRole[] };
    if (q && q.trim().length > 0) {
      where.OR = [
        { email: { contains: q, mode: 'insensitive' } },
        { professional: { name: { contains: q, mode: 'insensitive' } } },
      ];
    }
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: { professional: true },
        orderBy: { name: 'asc' },
        skip: pagination.skip,
        take: pagination.take,
      }),
      this.prisma.user.count({ where }),
    ]);
    return buildPaginatedResult(
      users.map((u) => this.sanitize(u)),
      total,
      pagination,
    );
  }

  async createUser(dto: CreateUserDto) {
    const existing = await this.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Já existe um usuário com este email.');
    }
    if (dto.professionalId) {
      const linked = await this.prisma.user.findUnique({
        where: { professionalId: dto.professionalId },
      });
      if (linked) {
        throw new ConflictException(
          'Este profissional já está vinculado a outro usuário.',
        );
      }
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        role: dto.role as UserRole,
        level: dto.level,
        professionalId: dto.professionalId,
        active: dto.active,
      },
      include: { professional: true },
    });
    return this.sanitize(user);
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    if (dto.professionalId) {
      const linked = await this.prisma.user.findUnique({
        where: { professionalId: dto.professionalId },
      });
      if (linked && linked.id !== id) {
        throw new ConflictException(
          'Este profissional já está vinculado a outro usuário.',
        );
      }
    }
    const data: {
      name?: string;
      role?: UserRole;
      level?: number;
      active?: boolean;
      passwordHash?: string;
      professionalId?: string | null;
    } = {
      name: dto.name,
      role: dto.role as UserRole | undefined,
      level: dto.level,
      active: dto.active,
      professionalId: dto.professionalId,
    };
    if (dto.password) {
      data.passwordHash = await bcrypt.hash(dto.password, 10);
    }
    const user = await this.prisma.user.update({
      where: { id },
      data,
      include: { professional: true },
    });
    return this.sanitize(user);
  }
}
