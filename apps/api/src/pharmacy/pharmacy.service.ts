import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { buildPaginatedResult, parsePagination } from '../common/pagination.js';

const PRESCRIPTION_INCLUDE = {
  consultation: {
    include: {
      professional: true,
      encounter: { include: { patient: true } },
    },
  },
  dispensedBy: true,
} as const;

type PrescriptionWithRelations = {
  id: string;
  medication: string;
  route: string;
  dosage: string | null;
  quantity: string | null;
  dispensed: boolean;
  dispensedAt: Date | null;
  createdAt: Date;
  consultation: {
    encounterId: string;
    professional: { name: string };
    encounter: {
      patient: { id: string; name: string; cpf: string; birthDate: Date };
    };
  };
  dispensedBy: { name: string } | null;
};

@Injectable()
export class PharmacyService {
  constructor(private readonly prisma: PrismaService) {}

  private serialize(item: PrescriptionWithRelations) {
    return {
      id: item.id,
      medication: item.medication,
      route: item.route,
      dosage: item.dosage,
      quantity: item.quantity,
      dispensed: item.dispensed,
      dispensedAt: item.dispensedAt,
      dispensedByName: item.dispensedBy?.name ?? null,
      createdAt: item.createdAt,
      encounterId: item.consultation.encounterId,
      prescribedByName: item.consultation.professional.name,
      patient: item.consultation.encounter.patient,
    };
  }

  async queue() {
    const items = await this.prisma.prescriptionItem.findMany({
      where: { dispensed: false },
      include: PRESCRIPTION_INCLUDE,
      orderBy: { createdAt: 'asc' },
    });
    return items.map((item) => this.serialize(item));
  }

  async history(page?: string, pageSize?: string) {
    const pagination = parsePagination(page, pageSize);
    const where = { dispensed: true };
    const [items, total] = await Promise.all([
      this.prisma.prescriptionItem.findMany({
        where,
        include: PRESCRIPTION_INCLUDE,
        orderBy: { dispensedAt: 'desc' },
        skip: pagination.skip,
        take: pagination.take,
      }),
      this.prisma.prescriptionItem.count({ where }),
    ]);
    return buildPaginatedResult(
      items.map((item) => this.serialize(item)),
      total,
      pagination,
    );
  }

  async dispense(id: string, dispensedById: string) {
    const item = await this.prisma.prescriptionItem.findUnique({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException('Prescrição não encontrada');
    }

    // Atomic conditional update — guards against dispensing the same
    // prescription twice from two concurrent requests.
    const result = await this.prisma.prescriptionItem.updateMany({
      where: { id, dispensed: false },
      data: { dispensed: true, dispensedAt: new Date(), dispensedById },
    });
    if (result.count === 0) {
      throw new NotFoundException('Prescrição já foi dispensada');
    }

    const updated = await this.prisma.prescriptionItem.findUniqueOrThrow({
      where: { id },
      include: PRESCRIPTION_INCLUDE,
    });
    return this.serialize(updated);
  }
}
