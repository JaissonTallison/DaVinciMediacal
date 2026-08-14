export type UserRole =
  'ADMIN' | 'RECEPCIONISTA' | 'ENFERMEIRO' | 'MEDICO' | 'GESTOR';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type EncounterStatus =
  | 'RECEPCAO'
  | 'AGUARDANDO_TRIAGEM'
  | 'EM_TRIAGEM'
  | 'AGUARDANDO_ATENDIMENTO'
  | 'EM_ATENDIMENTO'
  | 'EM_OBSERVACAO'
  | 'AGUARDANDO_INTERNACAO'
  | 'FINALIZADO';

export type RiskLevel = 'VERMELHO' | 'LARANJA' | 'AMARELO' | 'VERDE' | 'AZUL';

export type ConsultationOutcome = 'ALTA' | 'OBSERVACAO' | 'INTERNACAO';

export type InternmentRequestStatus = 'PENDENTE' | 'RESOLVIDO';

export interface Patient {
  id: string;
  name: string;
  cpf: string;
  susNumber: string | null;
  birthDate: string;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
  encounters?: { status: EncounterStatus }[];
}

export interface EncounterSummary {
  id: string;
  status: EncounterStatus;
  arrivedAt: string;
  waitingSince: string;
  finalizedAt: string | null;
  patient: Patient;
  riskLevel: RiskLevel | null;
}

export interface TriageRecord {
  id: string;
  encounterId: string;
  professionalId: string;
  professionalName: string;
  riskLevel: RiskLevel | null;
  notes: string | null;
  startedAt: string;
  completedAt: string | null;
}

export interface ConsultationRecord {
  id: string;
  encounterId: string;
  professionalId: string;
  professionalName: string;
  startedAt: string;
  completedAt: string | null;
  notes: string | null;
  outcome: ConsultationOutcome | null;
}

export interface ObservationNoteRecord {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface ObservationRecord {
  id: string;
  encounterId: string;
  startedAt: string;
  dischargedAt: string | null;
  patient: Patient;
  riskLevel: RiskLevel | null;
  notes: ObservationNoteRecord[];
}

export interface InternmentNoteRecord {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface InternmentRequestRecord {
  id: string;
  encounterId: string;
  requestedWard: string;
  reportContent: string | null;
  status: InternmentRequestStatus;
  requestedAt: string;
  resolvedAt: string | null;
  patient: Patient;
  riskLevel: RiskLevel | null;
  notes: InternmentNoteRecord[];
}

export interface EncounterHistoryEntry {
  status: EncounterStatus;
  changedAt: string;
}

export interface EncounterDetail extends EncounterSummary {
  statusHistory: EncounterHistoryEntry[];
  triage: TriageRecord | null;
  consultation: ConsultationRecord | null;
  observation: ObservationRecord | null;
  internmentRequest: InternmentRequestRecord | null;
}

export interface PatientHistory extends Patient {
  encounters: EncounterDetail[];
}
