import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const [
      totalPatients,
      activeProfessionals,
      receptionWaiting,
      triageWaiting,
      attendanceWaiting,
      observationCount,
    ] = await Promise.all([
      this.prisma.patient.count(),
      this.prisma.user.count({
        where: { active: true, role: { in: ['MEDICO', 'ENFERMEIRO'] } },
      }),
      this.prisma.encounter.count({ where: { status: 'RECEPCAO' } }),
      this.prisma.encounter.count({
        where: { status: { in: ['AGUARDANDO_TRIAGEM', 'EM_TRIAGEM'] } },
      }),
      this.prisma.encounter.count({
        where: { status: { in: ['AGUARDANDO_ATENDIMENTO', 'EM_ATENDIMENTO'] } },
      }),
      this.prisma.encounter.count({ where: { status: 'EM_OBSERVACAO' } }),
    ]);

    return {
      totalPatients,
      activeProfessionals,
      flow: {
        reception: receptionWaiting,
        triage: triageWaiting,
        attendance: attendanceWaiting,
        observation: observationCount,
      },
    };
  }

  async arrivalsLast30Days() {
    const end = new Date();
    const start = new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);
    start.setHours(0, 0, 0, 0);

    const arrivals = await this.prisma.encounter.findMany({
      where: { arrivedAt: { gte: start } },
      select: { arrivedAt: true },
    });

    const counts = new Map<string, number>();
    for (let i = 0; i < 30; i += 1) {
      const d = new Date(start.getTime() + i * 24 * 60 * 60 * 1000);
      counts.set(dayKey(d), 0);
    }
    for (const { arrivedAt } of arrivals) {
      const key = dayKey(arrivedAt);
      if (counts.has(key)) {
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }

    return Array.from(counts.entries()).map(([date, count]) => ({
      date,
      count,
    }));
  }

  async arrivalsMonthly() {
    const year = new Date().getFullYear();
    const start = new Date(year, 0, 1);
    const end = new Date(year + 1, 0, 1);

    const arrivals = await this.prisma.encounter.findMany({
      where: { arrivedAt: { gte: start, lt: end } },
      select: { arrivedAt: true },
    });

    const counts = new Array(12).fill(0) as number[];
    for (const { arrivedAt } of arrivals) {
      counts[arrivedAt.getMonth()] += 1;
    }

    return counts.map((count, index) => ({ month: index + 1, count }));
  }

  async recentActivity(take = 5) {
    const entries = await this.prisma.statusHistoryEntry.findMany({
      orderBy: { changedAt: 'desc' },
      take,
      include: {
        encounter: {
          select: { patient: { select: { name: true } } },
        },
      },
    });

    return entries.map((entry) => ({
      id: entry.id,
      encounterId: entry.encounterId,
      patientName: entry.encounter.patient.name,
      status: entry.status,
      changedAt: entry.changedAt,
    }));
  }
}
