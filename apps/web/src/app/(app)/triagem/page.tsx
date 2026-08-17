'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ClipboardList, ClipboardCheck, History } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { PageHeader } from '@/components/ui/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { RiskBadge, riskTones } from '@/components/ui/badge';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import {
  EmptyState,
  ErrorMessage,
  Loading,
  TableSkeleton,
} from '@/components/ui/states';
import { useElapsedTime } from '@/hooks/use-elapsed-time';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/cn';
import { ApiError } from '@/lib/api-client';
import {
  calculateAge,
  formatDateTime,
  RISK_LABELS,
  RISK_URGENCY_LABELS,
} from '@/lib/format';
import { useStaffPicker } from '@/lib/queries/users';
import {
  useCompleteTriage,
  useStartTriageProcess,
  useTriageDetail,
  useTriageHistory,
  useTriageQueue,
} from '@/lib/queries/triage';
import type { RiskLevel } from '@/lib/types';

function WaitTime({ since }: { since: string }) {
  return <span>{useElapsedTime(since)}</span>;
}

const RISK_OPTIONS: RiskLevel[] = ['VERMELHO', 'LARANJA', 'AMARELO', 'VERDE', 'AZUL'];

const RISK_CARD_CLASSES: Record<RiskLevel, string> = {
  VERMELHO: 'border-danger bg-danger-soft',
  LARANJA: 'border-accent bg-accent-soft',
  AMARELO: 'border-warning bg-warning-soft',
  VERDE: 'border-success bg-success-soft',
  AZUL: 'border-primary bg-primary-soft',
};

function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12.5px] font-semibold uppercase tracking-wide text-foreground-muted border-b border-border pb-2">
        {title}
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">{children}</div>
    </div>
  );
}

export default function TriagemPage() {
  const [triageEncounterId, setTriageEncounterId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Triagem"
        title="Classificação de Risco"
        description="Avalie o paciente e defina a prioridade de atendimento."
      />

      <Card>
        <Tabs defaultValue="fila">
          <div className="px-5 pt-2">
            <TabsList>
              <TabsTrigger value="fila">Fila de Espera</TabsTrigger>
              <TabsTrigger value="historico">Histórico de Triagens</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="fila">
            <QueueTab onSelect={setTriageEncounterId} />
          </TabsContent>
          <TabsContent value="historico">
            <HistoryTab />
          </TabsContent>
        </Tabs>
      </Card>

      <TriageModal
        key={triageEncounterId ?? 'closed'}
        encounterId={triageEncounterId}
        onClose={() => setTriageEncounterId(null)}
      />
    </div>
  );
}

function QueueTab({ onSelect }: { onSelect: (encounterId: string) => void }) {
  const { data, isLoading, isError } = useTriageQueue();

  if (isLoading) return <TableSkeleton columns={4} />;
  if (isError)
    return <ErrorMessage message="Não foi possível carregar a fila." />;
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="Nenhum paciente aguardando triagem"
        description="Pacientes aparecem aqui após serem encaminhados pela recepção."
      />
    );
  }

  return (
    <Table>
      <TableHead>
        <Th>Tempo de espera</Th>
        <Th>Paciente</Th>
        <Th>Prioridade (prévia)</Th>
        <Th>Ação</Th>
      </TableHead>
      <TableBody>
        {data.map((encounter) => (
          <Tr key={encounter.id}>
            <Td>
              <WaitTime since={encounter.waitingSince} />
            </Td>
            <Td>
              <div className="font-medium text-foreground">
                {encounter.patient.name}
              </div>
              <div className="text-[13.5px] text-foreground-muted">
                {calculateAge(encounter.patient.birthDate)} anos · chegada{' '}
                {formatDateTime(encounter.arrivedAt)}
              </div>
            </Td>
            <Td>
              <RiskBadge level={encounter.riskLevel} />
            </Td>
            <Td>
              <Button size="sm" onClick={() => onSelect(encounter.id)}>
                <ClipboardList className="h-3.5 w-3.5" />
                Realizar Triagem
              </Button>
            </Td>
          </Tr>
        ))}
      </TableBody>
    </Table>
  );
}

function HistoryTab() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useTriageHistory(page);

  if (isLoading) return <TableSkeleton columns={4} />;
  if (isError)
    return <ErrorMessage message="Não foi possível carregar o histórico." />;
  if (!data || data.items.length === 0) {
    return (
      <EmptyState icon={History} title="Nenhuma triagem registrada ainda" />
    );
  }

  return (
    <>
      <Table>
        <TableHead>
          <Th>Paciente</Th>
          <Th>Risco</Th>
          <Th>Profissional</Th>
          <Th>Concluída em</Th>
        </TableHead>
        <TableBody>
          {data.items.map((encounter) => (
            <Tr key={encounter.id}>
              <Td>{encounter.patient.name}</Td>
              <Td>
                <RiskBadge level={encounter.triage?.riskLevel} />
              </Td>
              <Td>{encounter.triage?.professionalName ?? '—'}</Td>
              <Td>
                {encounter.triage?.completedAt
                  ? formatDateTime(encounter.triage.completedAt)
                  : '—'}
              </Td>
            </Tr>
          ))}
        </TableBody>
      </Table>
      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        totalPages={data.totalPages}
        onPageChange={setPage}
      />
    </>
  );
}

function TriageModal({
  encounterId,
  onClose,
}: {
  encounterId: string | null;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const { data: encounter, isLoading } = useTriageDetail(encounterId);
  const startTriage = useStartTriageProcess();
  const completeTriage = useCompleteTriage(encounterId ?? '');
  const { data: nurses = [] } = useStaffPicker(['ENFERMEIRO']);

  const [professionalId, setProfessionalId] = useState(user?.id ?? '');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');
  const [temperature, setTemperature] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [respiratoryRate, setRespiratoryRate] = useState('');
  const [oxygenSaturation, setOxygenSaturation] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [riskLevel, setRiskLevel] = useState<RiskLevel | null>(null);
  const [allergies, setAllergies] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (encounter?.status === 'AGUARDANDO_TRIAGEM' && encounterId) {
      startTriage.mutate(encounterId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encounter?.status, encounterId]);

  const canTriage =
    encounter?.status === 'EM_TRIAGEM' || encounter?.status === 'AGUARDANDO_TRIAGEM';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!encounterId || !encounter) return;
    if (!riskLevel) {
      setError('Selecione a classificação de risco.');
      return;
    }
    try {
      await completeTriage.mutateAsync({
        riskLevel,
        professionalId: professionalId || undefined,
        chiefComplaint,
        bloodPressure: bloodPressure || undefined,
        temperature: temperature ? Number(temperature) : undefined,
        heartRate: heartRate ? Number(heartRate) : undefined,
        respiratoryRate: respiratoryRate ? Number(respiratoryRate) : undefined,
        oxygenSaturation: oxygenSaturation ? Number(oxygenSaturation) : undefined,
        weight: weight ? Number(weight) : undefined,
        height: height ? Number(height) : undefined,
        allergies: allergies || undefined,
      });
      toast.success(`Triagem concluída para ${encounter.patient.name}.`);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível salvar a triagem.',
      );
    }
  };

  return (
    <Modal
      open={!!encounterId}
      onOpenChange={(open) => !open && onClose()}
      title={encounter ? `Triagem de: ${encounter.patient.name}` : 'Triagem'}
      icon={ClipboardList}
      className="max-w-2xl"
      footer={
        canTriage ? (
          <>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" form="triage-form" disabled={completeTriage.isPending}>
              {completeTriage.isPending ? 'Salvando...' : 'Finalizar Triagem'}
            </Button>
          </>
        ) : (
          <Button type="button" variant="secondary" onClick={onClose}>
            Fechar
          </Button>
        )
      }
    >
      {isLoading && <Loading />}
      {!isLoading && encounter && !canTriage && (
        <p className="text-sm text-foreground-muted">
          Este paciente já passou pela etapa de triagem (status atual: {encounter.status}).
        </p>
      )}
      {!isLoading && encounter && canTriage && (
        <form id="triage-form" className="flex flex-col gap-6" onSubmit={handleSubmit}>
          <FormSection title="Responsável">
            <Field label="Profissional responsável pela triagem" className="sm:col-span-4">
              <Select
                required
                value={professionalId}
                onChange={(e) => setProfessionalId(e.target.value)}
              >
                <option value="">Selecione...</option>
                {nurses.map((nurse) => (
                  <option key={nurse.id} value={nurse.id}>
                    {nurse.name}
                  </option>
                ))}
              </Select>
            </Field>
          </FormSection>

          <FormSection title="Queixa e sinais vitais">
            <Field label="Queixa principal" className="sm:col-span-4">
              <Textarea
                required
                value={chiefComplaint}
                onChange={(e) => setChiefComplaint(e.target.value)}
                placeholder="Descreva os sintomas..."
              />
            </Field>
            <Field label="PA (mmHg)">
              <Input
                value={bloodPressure}
                onChange={(e) => setBloodPressure(e.target.value)}
                placeholder="Ex: 120x80"
              />
            </Field>
            <Field label="Temp (°C)">
              <Input
                type="number"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                placeholder="36.5"
              />
            </Field>
            <Field label="FC (bpm)">
              <Input
                type="number"
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                placeholder="80"
              />
            </Field>
            <Field label="FR (rpm)">
              <Input
                type="number"
                value={respiratoryRate}
                onChange={(e) => setRespiratoryRate(e.target.value)}
                placeholder="16"
              />
            </Field>
            <Field label="SpO2 (%)">
              <Input
                type="number"
                value={oxygenSaturation}
                onChange={(e) => setOxygenSaturation(e.target.value)}
                placeholder="98"
              />
            </Field>
            <Field label="Peso (kg)">
              <Input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="Ex: 70.5"
              />
            </Field>
            <Field label="Altura (m)">
              <Input
                type="number"
                step="0.01"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="Ex: 1.75"
              />
            </Field>
          </FormSection>

          <FormSection title="Classificação de risco (Manchester)">
            <div className="grid grid-cols-2 gap-2 sm:col-span-4 sm:grid-cols-5">
              {RISK_OPTIONS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setRiskLevel(level)}
                  className={cn(
                    'flex flex-col items-center gap-0.5 rounded-lg border px-2 py-3 text-center transition-colors',
                    riskLevel === level
                      ? RISK_CARD_CLASSES[level]
                      : 'border-border bg-surface hover:border-border-strong hover:bg-surface-sunken',
                  )}
                >
                  <span
                    className={cn(
                      'text-[14px] font-semibold',
                      riskLevel === level ? riskTones[level].text : 'text-foreground',
                    )}
                  >
                    {RISK_LABELS[level]}
                  </span>
                  <span
                    className={cn(
                      'text-[11.5px]',
                      riskLevel === level ? riskTones[level].text : 'text-foreground-muted',
                    )}
                  >
                    {RISK_URGENCY_LABELS[level]}
                  </span>
                </button>
              ))}
            </div>
          </FormSection>

          <FormSection title="Observações adicionais">
            <Field label="Alergias" className="sm:col-span-4">
              <Input
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="Nenhuma conhecida"
              />
            </Field>
          </FormSection>

          {error && <p className="text-sm text-danger">{error}</p>}
        </form>
      )}
    </Modal>
  );
}
