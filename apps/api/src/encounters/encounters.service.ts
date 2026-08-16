import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { EncounterStatus, Prisma } from '../../generated/prisma/client.js';

export type PrismaTx = Prisma.TransactionClient;

export const ENCOUNTER_DETAIL_INCLUDE = {
  patient: true,
  triage: { include: { professional: true } },
  consultation: { include: { professional: true } },
  observation: { include: { notes: { include: { author: true } } } },
  internmentRequest: { include: { notes: { include: { author: true } } } },
  statusHistory: { orderBy: { changedAt: 'asc' as const } },
} as const;

type EncounterWithRelations = {
  id: string;
  status: EncounterStatus;
  arrivedAt: Date;
  finalizedAt: Date | null;
  patient: {
    id: string;
    name: string;
    cpf: string;
    susNumber: string | null;
    birthDate: Date;
    phone: string | null;
    createdAt: Date;
    updatedAt: Date;
  };
  triage?: {
    id: string;
    encounterId: string;
    professionalId: string;
    professional: { name: string };
    riskLevel: string | null;
    notes: string | null;
    startedAt: Date;
    completedAt: Date | null;
  } | null;
  consultation?: {
    id: string;
    encounterId: string;
    professionalId: string;
    professional: { name: string };
    startedAt: Date;
    completedAt: Date | null;
    notes: string | null;
    outcome: string | null;
  } | null;
  observation?: {
    id: string;
    encounterId: string;
    startedAt: Date;
    dischargedAt: Date | null;
    notes: {
      id: string;
      authorId: string;
      author: { name: string };
      content: string;
      createdAt: Date;
    }[];
  } | null;
  internmentRequest?: {
    id: string;
    encounterId: string;
    requestedWard: string;
    reportContent: string | null;
    status: string;
    requestedAt: Date;
    resolvedAt: Date | null;
    notes: {
      id: string;
      authorId: string;
      author: { name: string };
      content: string;
      createdAt: Date;
    }[];
  } | null;
  statusHistory?: { status: EncounterStatus; changedAt: Date }[];
};

@Injectable()
export class EncountersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Atomically moves an encounter from one of `fromStatuses` to `toStatus`.
   * The guard is enforced by the DB via a conditional `updateMany` (not a
   * separate read-then-write), so two concurrent requests racing the same
   * transition can't both succeed — the loser gets a ConflictException.
   */
  async transitionStatus(
    tx: PrismaTx,
    encounterId: string,
    fromStatuses: EncounterStatus[],
    toStatus: EncounterStatus,
  ): Promise<void> {
    const result = await tx.encounter.updateMany({
      where: { id: encounterId, status: { in: fromStatuses } },
      data: {
        status: toStatus,
        finalizedAt: toStatus === 'FINALIZADO' ? new Date() : null,
      },
    });

    if (result.count === 0) {
      throw new ConflictException(
        'O paciente não está mais no estado esperado para esta ação (pode já ter sido processado).',
      );
    }

    await tx.statusHistoryEntry.create({
      data: { encounterId, status: toStatus },
    });
  }

  private waitingSince(encounter: EncounterWithRelations): Date {
    const entries = encounter.statusHistory ?? [];
    for (let i = entries.length - 1; i >= 0; i -= 1) {
      if (entries[i].status === encounter.status) {
        return entries[i].changedAt;
      }
    }
    return encounter.arrivedAt;
  }

  serializeSummary(encounter: EncounterWithRelations) {
    return {
      id: encounter.id,
      status: encounter.status,
      arrivedAt: encounter.arrivedAt,
      waitingSince: this.waitingSince(encounter),
      finalizedAt: encounter.finalizedAt,
      patient: encounter.patient,
      riskLevel: encounter.triage?.riskLevel ?? null,
    };
  }

  serializeDetail(encounter: EncounterWithRelations) {
    return {
      ...this.serializeSummary(encounter),
      statusHistory: encounter.statusHistory ?? [],
      triage: encounter.triage
        ? {
            id: encounter.triage.id,
            encounterId: encounter.triage.encounterId,
            professionalId: encounter.triage.professionalId,
            professionalName: encounter.triage.professional.name,
            riskLevel: encounter.triage.riskLevel,
            notes: encounter.triage.notes,
            startedAt: encounter.triage.startedAt,
            completedAt: encounter.triage.completedAt,
          }
        : null,
      consultation: encounter.consultation
        ? {
            id: encounter.consultation.id,
            encounterId: encounter.consultation.encounterId,
            professionalId: encounter.consultation.professionalId,
            professionalName: encounter.consultation.professional.name,
            startedAt: encounter.consultation.startedAt,
            completedAt: encounter.consultation.completedAt,
            notes: encounter.consultation.notes,
            outcome: encounter.consultation.outcome,
          }
        : null,
      observation: encounter.observation
        ? {
            id: encounter.observation.id,
            encounterId: encounter.id,
            startedAt: encounter.observation.startedAt,
            dischargedAt: encounter.observation.dischargedAt,
            patient: encounter.patient,
            riskLevel: encounter.triage?.riskLevel ?? null,
            notes: encounter.observation.notes.map((note) => ({
              id: note.id,
              authorId: note.authorId,
              authorName: note.author.name,
              content: note.content,
              createdAt: note.createdAt,
            })),
          }
        : null,
      internmentRequest: encounter.internmentRequest
        ? {
            id: encounter.internmentRequest.id,
            encounterId: encounter.id,
            requestedWard: encounter.internmentRequest.requestedWard,
            reportContent: encounter.internmentRequest.reportContent,
            status: encounter.internmentRequest.status,
            requestedAt: encounter.internmentRequest.requestedAt,
            resolvedAt: encounter.internmentRequest.resolvedAt,
            patient: encounter.patient,
            riskLevel: encounter.triage?.riskLevel ?? null,
            notes: encounter.internmentRequest.notes.map((note) => ({
              id: note.id,
              authorId: note.authorId,
              authorName: note.author.name,
              content: note.content,
              createdAt: note.createdAt,
            })),
          }
        : null,
    };
  }
}
