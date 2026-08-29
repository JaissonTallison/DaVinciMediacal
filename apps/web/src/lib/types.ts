export type UserRole =
  | 'ADMIN'
  | 'RECEPCIONISTA'
  | 'ENFERMEIRO'
  | 'MEDICO'
  | 'GESTOR'
  | 'FARMACEUTICO'
  | 'DENTISTA';

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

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

export type PatientSex = 'MASCULINO' | 'FEMININO' | 'OUTRO';

export type PatientRace =
  | 'BRANCA'
  | 'PRETA'
  | 'PARDA'
  | 'AMARELA'
  | 'INDIGENA'
  | 'NAO_INFORMADA';

export interface Patient {
  id: string;
  name: string;
  motherName: string | null;
  cpf: string;
  rg: string | null;
  susNumber: string | null;
  medicalRecordNumber: string | null;
  birthDate: string;
  sex: PatientSex | null;
  race: PatientRace | null;
  phone: string | null;
  email: string | null;
  cep: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  createdAt: string;
  updatedAt: string;
  encounters?: { status: EncounterStatus }[];
}

export type ArrivalType =
  | 'ESPONTANEA'
  | 'RETORNO_AGENDADO'
  | 'ENCAMINHAMENTO'
  | 'AMBULANCIA_EMERGENCIA';

export interface EncounterSummary {
  id: string;
  status: EncounterStatus;
  arrivedAt: string;
  waitingSince: string;
  finalizedAt: string | null;
  arrivalType: ArrivalType;
  receptionNotes: string | null;
  patient: Patient;
  riskLevel: RiskLevel | null;
}

export interface TriageRecord {
  id: string;
  encounterId: string;
  professionalId: string;
  professionalName: string;
  riskLevel: RiskLevel | null;
  chiefComplaint: string | null;
  bloodPressure: string | null;
  temperature: number | null;
  heartRate: number | null;
  respiratoryRate: number | null;
  oxygenSaturation: number | null;
  weight: number | null;
  height: number | null;
  allergies: string | null;
  notes: string | null;
  startedAt: string;
  completedAt: string | null;
}

export interface PrescriptionItemRecord {
  id: string;
  medication: string;
  route: string;
  dosage: string | null;
  quantity: string | null;
  dispensed: boolean;
  dispensedAt: string | null;
}

export interface PharmacyPrescription {
  id: string;
  medication: string;
  route: string;
  dosage: string | null;
  quantity: string | null;
  dispensed: boolean;
  dispensedAt: string | null;
  dispensedByName: string | null;
  createdAt: string;
  encounterId: string;
  prescribedByName: string;
  patient: {
    id: string;
    name: string;
    cpf: string;
    birthDate: string;
  };
}

export interface ExamRequestRecord {
  id: string;
  examName: string;
  notes: string | null;
}

export interface MedicalCertificateRecord {
  id: string;
  daysOff: number | null;
  cid: string | null;
  content: string | null;
}

export interface ConsultationRecord {
  id: string;
  encounterId: string;
  professionalId: string;
  professionalName: string;
  startedAt: string;
  completedAt: string | null;
  notes: string | null;
  diagnosisCid: string | null;
  outcome: ConsultationOutcome | null;
  medications: PrescriptionItemRecord[];
  examRequests: ExamRequestRecord[];
  certificate: MedicalCertificateRecord | null;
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

export interface StaffUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  level: number;
  active: boolean;
  professional: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface Hospital {
  id: string;
  name: string;
  corporateName: string | null;
  cnpj: string | null;
  cnes: string | null;
  phone: string | null;
  email: string | null;
  cep: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Professional {
  id: string;
  name: string;
  cpf: string | null;
  rg: string | null;
  birthDate: string | null;
  hospitalId: string | null;
  hospital: { id: string; name: string } | null;
  cargo: string;
  council: string | null;
  councilNumber: string | null;
  specialty: string | null;
  phone: string | null;
  email: string | null;
  cep: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DayOfWeek =
  | 'SEGUNDA'
  | 'TERCA'
  | 'QUARTA'
  | 'QUINTA'
  | 'SEXTA'
  | 'SABADO'
  | 'DOMINGO';

export interface ScheduleBlock {
  id: string;
  professionalId: string;
  professional: { id: string; name: string };
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
}

export type DentalDemandType = 'LIVRE' | 'AGENDADA';

export type DentalEncounterStatus = 'AGUARDANDO' | 'EM_ATENDIMENTO' | 'FINALIZADO';

export type DentalAppointmentStatus = 'AGENDADO' | 'ATENDIDO' | 'CANCELADO';

export interface DentalEncounter {
  id: string;
  patientId: string;
  patient: Patient;
  demandType: DentalDemandType;
  status: DentalEncounterStatus;
  reason: string | null;
  arrivedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  dentistId: string | null;
  dentistName: string | null;
  procedure: string | null;
  teeth: string | null;
  notes: string | null;
}

export interface DentalAppointment {
  id: string;
  patientId: string;
  patient: Patient;
  dentistId: string | null;
  dentistName: string | null;
  scheduledAt: string;
  notes: string | null;
  status: DentalAppointmentStatus;
  encounterId: string | null;
}
