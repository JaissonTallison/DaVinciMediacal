'use client';

import { use } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { RiskBadge, StatusBadge } from '@/components/ui/badge';
import { ErrorMessage, Loading } from '@/components/ui/states';
import {
  calculateAge,
  formatCpf,
  formatDate,
  formatDateTime,
  OUTCOME_LABELS,
  STATUS_LABELS,
} from '@/lib/format';
import { usePatientHistory } from '@/lib/queries/patients';
import type { EncounterDetail } from '@/lib/types';

export default function PatientHistoryPage({
  params,
}: {
  params: Promise<{ patientId: string }>;
}) {
  const { patientId } = use(params);
  const { data: patient, isLoading, isError } = usePatientHistory(patientId);

  if (isLoading) return <Loading />;
  if (isError || !patient) {
    return <ErrorMessage message="Paciente não encontrado." />;
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Card>
        <CardHeader
          title={patient.name}
          description={`CPF ${formatCpf(patient.cpf)}${
            patient.susNumber ? ` · SUS ${patient.susNumber}` : ''
          } · ${calculateAge(patient.birthDate)} anos · nascido em ${formatDate(
            patient.birthDate,
          )}`}
        />
      </Card>

      <h2 className="text-lg font-semibold text-foreground">
        Histórico Assistencial
      </h2>

      {patient.encounters.length === 0 && (
        <Card>
          <CardBody>
            <p className="text-sm text-foreground-muted">
              Nenhum atendimento registrado para este paciente ainda.
            </p>
          </CardBody>
        </Card>
      )}

      {patient.encounters.map((encounter) => (
        <EncounterCard key={encounter.id} encounter={encounter} />
      ))}
    </div>
  );
}

function EncounterCard({ encounter }: { encounter: EncounterDetail }) {
  return (
    <Card>
      <CardHeader
        title={`Atendimento de ${formatDateTime(encounter.arrivedAt)}`}
        action={<StatusBadge status={encounter.status} />}
      />
      <CardBody className="flex flex-col gap-4">
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-foreground-muted">
            Linha do tempo
          </p>
          <ol className="flex flex-col gap-1 text-sm">
            {encounter.statusHistory.map((entry, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>{STATUS_LABELS[entry.status]}</span>
                <span className="text-xs text-foreground-muted">
                  {formatDateTime(entry.changedAt)}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {encounter.triage && (
          <Section title="Triagem">
            <RiskBadge level={encounter.triage.riskLevel} className="mb-2" />
            <p className="text-sm text-foreground">
              {encounter.triage.notes || 'Sem observações registradas.'}
            </p>
            <p className="mt-1 text-xs text-foreground-muted">
              por {encounter.triage.professionalName}
            </p>
          </Section>
        )}

        {encounter.consultation && (
          <Section title="Atendimento Médico">
            <p className="text-sm text-foreground">
              {encounter.consultation.notes || 'Sem observações registradas.'}
            </p>
            <p className="mt-1 text-xs text-foreground-muted">
              por {encounter.consultation.professionalName}
              {encounter.consultation.outcome
                ? ` · desfecho: ${OUTCOME_LABELS[encounter.consultation.outcome]}`
                : ''}
            </p>
          </Section>
        )}

        {encounter.observation && (
          <Section title="Observação">
            <p className="text-xs text-foreground-muted">
              Início: {formatDateTime(encounter.observation.startedAt)}
              {encounter.observation.dischargedAt
                ? ` · Alta: ${formatDateTime(encounter.observation.dischargedAt)}`
                : ' · em andamento'}
            </p>
            {encounter.observation.notes.length > 0 && (
              <ul className="mt-2 flex flex-col gap-1">
                {encounter.observation.notes.map((note) => (
                  <li key={note.id} className="text-sm text-foreground">
                    {note.content}
                    <span className="ml-1 text-xs text-foreground-muted">
                      ({note.authorName})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        )}

        {encounter.internmentRequest && (
          <Section title="Solicitação de Internação">
            <p className="text-sm text-foreground">
              Ala: {encounter.internmentRequest.requestedWard} · status:{' '}
              {encounter.internmentRequest.status}
            </p>
            {encounter.internmentRequest.reportContent && (
              <p className="mt-1 text-sm text-foreground-muted">
                Laudo: {encounter.internmentRequest.reportContent}
              </p>
            )}
          </Section>
        )}
      </CardBody>
    </Card>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border p-3">
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-foreground-muted">
        {title}
      </p>
      {children}
    </div>
  );
}
