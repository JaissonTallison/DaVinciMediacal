import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function endOfToday(): Date {
  const start = startOfToday();
  return new Date(start.getTime() + 24 * 60 * 60 * 1000);
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const start = startOfToday();
    const end = endOfToday();

    const [
      currentQueueCount,
      attendancesStartedToday,
      attendancesFinishedToday,
      completedTriagesToday,
      outcomeGroups,
    ] = await Promise.all([
      this.prisma.encounter.count({
        where: { status: { not: 'FINALIZADO' } },
      }),
      this.prisma.consultation.count({
        where: { startedAt: { gte: start, lt: end } },
      }),
      this.prisma.consultation.count({
        where: { completedAt: { gte: start, lt: end } },
      }),
      this.prisma.triage.findMany({
        where: { completedAt: { gte: start, lt: end } },
        select: { startedAt: true, completedAt: true, riskLevel: true },
      }),
      this.prisma.consultation.groupBy({
        by: ['outcome'],
        where: { completedAt: { gte: start, lt: end } },
        _count: true,
      }),
    ]);

    const avgTriageMinutes =
      completedTriagesToday.length > 0
        ? Math.round(
            completedTriagesToday.reduce(
              (sum, t) =>
                sum +
                (t.completedAt!.getTime() - t.startedAt.getTime()) / 60000,
              0,
            ) / completedTriagesToday.length,
          )
        : null;

    const riskCounts: Record<string, number> = {};
    for (const triage of completedTriagesToday) {
      if (triage.riskLevel) {
        riskCounts[triage.riskLevel] = (riskCounts[triage.riskLevel] ?? 0) + 1;
      }
    }

    const outcomeCounts: Record<string, number> = {};
    for (const group of outcomeGroups) {
      if (group.outcome) {
        outcomeCounts[group.outcome] = group._count;
      }
    }

    return {
      date: new Date().toISOString(),
      currentQueueCount,
      attendancesStartedToday,
      attendancesFinishedToday,
      avgTriageMinutes,
      riskClassificationToday: riskCounts,
      outcomesToday: outcomeCounts,
    };
  }
}
