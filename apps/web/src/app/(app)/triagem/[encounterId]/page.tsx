'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Select, Textarea } from '@/components/ui/field';
import { ErrorMessage, Loading } from '@/components/ui/states';
import { ApiError } from '@/lib/api-client';
import {
  calculateAge,
  formatCpf,
  formatDateTime,
  RISK_LABELS,
} from '@/lib/format';
import {
  useCompleteTriage,
  useStartTriageProcess,
  useTriageDetail,
} from '@/lib/queries/triage';
import type { RiskLevel } from '@/lib/types';

export default function TriagemFormPage({
  params,
}: {
  params: Promise<{ encounterId: string }>;
}) {
  const { encounterId } = use(params);
  const router = useRouter();
  const { data: encounter, isLoading, isError } = useTriageDetail(encounterId);
  const startTriage = useStartTriageProcess();
  const completeTriage = useCompleteTriage(encounterId);

  const [riskLevel, setRiskLevel] = useState<RiskLevel>('VERDE');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (encounter?.status === 'AGUARDANDO_TRIAGEM') {
      startTriage.mutate(encounterId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encounter?.status, encounterId]);

  if (isLoading) return <Loading />;
  if (isError || !encounter) {
    return <ErrorMessage message="Atendimento não encontrado." />;
  }

  const canTriage =
    encounter.status === 'EM_TRIAGEM' ||
    encounter.status === 'AGUARDANDO_TRIAGEM';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await completeTriage.mutateAsync({
        riskLevel,
        notes: notes || undefined,
      });
      router.push('/triagem');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível salvar a triagem.',
      );
    }
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="font-serif text-2xl font-semibold text-foreground">
        Realizar Triagem
      </h1>

      <Card>
        <CardHeader
          title={encounter.patient.name}
          description={`CPF ${formatCpf(encounter.patient.cpf)} · ${calculateAge(
            encounter.patient.birthDate,
          )} anos · chegada ${formatDateTime(encounter.arrivedAt)}`}
        />
      </Card>

      {!canTriage && (
        <Card>
          <CardBody>
            <p className="text-sm text-foreground-muted">
              Este paciente já passou pela etapa de triagem (status atual:{' '}
              {encounter.status}).
            </p>
          </CardBody>
        </Card>
      )}

      {canTriage && (
        <Card>
          <CardHeader title="Classificação de risco" />
          <CardBody>
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <Field label="Classificação de risco">
                <Select
                  value={riskLevel}
                  onChange={(e) => setRiskLevel(e.target.value as RiskLevel)}
                >
                  {Object.entries(RISK_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label="Observações (opcional)">
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Sinais vitais, queixa principal, observações..."
                />
              </Field>

              {error && <p className="text-sm text-danger">{error}</p>}

              <div className="flex justify-end">
                <Button type="submit" disabled={completeTriage.isPending}>
                  {completeTriage.isPending
                    ? 'Salvando...'
                    : 'Concluir Triagem'}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
