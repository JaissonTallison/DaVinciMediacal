'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { RiskBadge } from '@/components/ui/badge';
import { ErrorMessage, Loading } from '@/components/ui/states';
import { ApiError } from '@/lib/api-client';
import { calculateAge, formatCpf, formatDateTime } from '@/lib/format';
import {
  useAttendanceDetail,
  useCompleteAttendance,
  useStartAttendance,
} from '@/lib/queries/attendance';
import type { ConsultationOutcome } from '@/lib/types';

const OUTCOME_OPTIONS: { value: ConsultationOutcome; label: string }[] = [
  { value: 'ALTA', label: 'Alta / Encerramento' },
  { value: 'OBSERVACAO', label: 'Encaminhar para Observação' },
  { value: 'INTERNACAO', label: 'Encaminhar para Internação' },
];

export default function AtendimentoDetailPage({
  params,
}: {
  params: Promise<{ encounterId: string }>;
}) {
  const { encounterId } = use(params);
  const router = useRouter();
  const {
    data: encounter,
    isLoading,
    isError,
  } = useAttendanceDetail(encounterId);
  const startAttendance = useStartAttendance();
  const completeAttendance = useCompleteAttendance(encounterId);

  const [notes, setNotes] = useState('');
  const [outcome, setOutcome] = useState<ConsultationOutcome>('ALTA');
  const [requestedWard, setRequestedWard] = useState('');
  const [reportContent, setReportContent] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (encounter?.status === 'AGUARDANDO_ATENDIMENTO') {
      startAttendance.mutate(encounterId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encounter?.status, encounterId]);

  if (isLoading) return <Loading />;
  if (isError || !encounter) {
    return <ErrorMessage message="Atendimento não encontrado." />;
  }

  const canAttend =
    encounter.status === 'EM_ATENDIMENTO' ||
    encounter.status === 'AGUARDANDO_ATENDIMENTO';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await completeAttendance.mutateAsync({
        outcome,
        notes: notes || undefined,
        requestedWard: outcome === 'INTERNACAO' ? requestedWard : undefined,
        reportContent: outcome === 'INTERNACAO' ? reportContent : undefined,
      });
      router.push('/atendimento');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível concluir o atendimento.',
      );
    }
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="font-serif text-2xl font-semibold text-foreground">
        Atendimento do Paciente
      </h1>

      <Card>
        <CardHeader
          title={encounter.patient.name}
          description={`CPF ${formatCpf(encounter.patient.cpf)} · ${calculateAge(
            encounter.patient.birthDate,
          )} anos`}
          action={<RiskBadge level={encounter.riskLevel} />}
        />
        <CardBody>
          <p className="text-sm text-foreground-muted">
            Triagem: {encounter.triage?.notes || 'sem observações registradas'}
          </p>
          <p className="mt-1 text-xs text-foreground-muted">
            Chegada em {formatDateTime(encounter.arrivedAt)}
          </p>
        </CardBody>
      </Card>

      {!canAttend && (
        <Card>
          <CardBody>
            <p className="text-sm text-foreground-muted">
              Este atendimento já foi concluído (status atual:{' '}
              {encounter.status}
              ).
            </p>
          </CardBody>
        </Card>
      )}

      {canAttend && (
        <Card>
          <CardHeader title="Registro do atendimento" />
          <CardBody>
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <Field label="Observações do atendimento">
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Diagnóstico, conduta, orientações..."
                />
              </Field>

              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Encaminhamento
                </label>
                <div className="flex flex-col gap-2">
                  {OUTCOME_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary-soft"
                    >
                      <input
                        type="radio"
                        name="outcome"
                        value={opt.value}
                        checked={outcome === opt.value}
                        onChange={() => setOutcome(opt.value)}
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              {outcome === 'INTERNACAO' && (
                <>
                  <Field label="Ala solicitada">
                    <Input
                      required
                      value={requestedWard}
                      onChange={(e) => setRequestedWard(e.target.value)}
                      placeholder="Ex: Clínica Médica, UTI..."
                    />
                  </Field>
                  <Field label="Laudo">
                    <Textarea
                      value={reportContent}
                      onChange={(e) => setReportContent(e.target.value)}
                      placeholder="Justificativa clínica para a internação..."
                    />
                  </Field>
                </>
              )}

              {error && <p className="text-sm text-danger">{error}</p>}

              <div className="flex justify-end">
                <Button type="submit" disabled={completeAttendance.isPending}>
                  {completeAttendance.isPending
                    ? 'Salvando...'
                    : 'Concluir Atendimento'}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
