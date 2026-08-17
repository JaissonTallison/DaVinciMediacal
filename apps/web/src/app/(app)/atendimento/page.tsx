'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Stethoscope, Plus, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PageHeader } from '@/components/ui/page-header';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { RiskBadge, riskAccentClass, riskTones } from '@/components/ui/badge';
import {
  EmptyState,
  ErrorMessage,
  Loading,
  TableSkeleton,
} from '@/components/ui/states';
import { ClipboardCheck, History } from 'lucide-react';
import { useElapsedTime } from '@/hooks/use-elapsed-time';
import { cn } from '@/lib/cn';
import { ApiError } from '@/lib/api-client';
import {
  calculateAge,
  formatDateTime,
  MEDICATION_ROUTE_OPTIONS,
  OUTCOME_LABELS,
  RISK_LABELS,
  ROLE_LABELS,
} from '@/lib/format';
import {
  useAttendanceDetail,
  useAttendanceQueue,
  useCompleteAttendance,
  useMyAttendanceHistory,
  useStartAttendance,
  type CertificateInput,
  type ExamRequestInput,
  type PrescriptionItemInput,
} from '@/lib/queries/attendance';
import { useAuth } from '@/lib/auth-context';
import type { ConsultationOutcome, RiskLevel } from '@/lib/types';

function WaitTime({ since }: { since: string }) {
  return <span>{useElapsedTime(since)}</span>;
}

const OUTCOME_OPTIONS: { value: ConsultationOutcome; label: string }[] = [
  { value: 'ALTA', label: 'Alta / Encerramento' },
  { value: 'OBSERVACAO', label: 'Encaminhar para Observação' },
  { value: 'INTERNACAO', label: 'Encaminhar para Internação' },
];

function VitalStat({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div>
      <p className="text-[11.5px] font-semibold uppercase tracking-wide text-foreground-muted">
        {label}
      </p>
      <p className={cn('text-[15px] font-semibold text-foreground', valueClassName)}>
        {value}
      </p>
    </div>
  );
}

export default function AtendimentoPage() {
  const { user } = useAuth();
  const [attendanceEncounterId, setAttendanceEncounterId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Atendimento"
        title="Painel de Atendimento Médico"
        description={user ? `${user.name} · ${ROLE_LABELS[user.role]}` : undefined}
      />

      <Card>
        <Tabs defaultValue="fila">
          <div className="px-5 pt-2">
            <TabsList>
              <TabsTrigger value="fila">Fila de Espera</TabsTrigger>
              <TabsTrigger value="historico">Meu Histórico</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="fila">
            <QueueTab onSelect={setAttendanceEncounterId} />
          </TabsContent>
          <TabsContent value="historico">
            <HistoryTab />
          </TabsContent>
        </Tabs>
      </Card>

      <AttendanceModal
        key={attendanceEncounterId ?? 'closed'}
        encounterId={attendanceEncounterId}
        onClose={() => setAttendanceEncounterId(null)}
      />
    </div>
  );
}

function QueueTab({ onSelect }: { onSelect: (encounterId: string) => void }) {
  const { data, isLoading, isError } = useAttendanceQueue();

  if (isLoading) return <TableSkeleton columns={4} />;
  if (isError)
    return <ErrorMessage message="Não foi possível carregar a fila." />;
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="Nenhum paciente aguardando atendimento"
      />
    );
  }

  return (
    <Table>
      <TableHead>
        <Th>Risco</Th>
        <Th>Paciente</Th>
        <Th>Espera</Th>
        <Th>Ação</Th>
      </TableHead>
      <TableBody>
        {data.map((encounter) => (
          <Tr
            key={encounter.id}
            className={riskAccentClass(encounter.riskLevel)}
          >
            <Td>
              <RiskBadge level={encounter.riskLevel} />
            </Td>
            <Td>
              <div className="font-medium text-foreground">
                {encounter.patient.name}
              </div>
              <div className="text-[13.5px] text-foreground-muted">
                {calculateAge(encounter.patient.birthDate)} anos
              </div>
            </Td>
            <Td>
              <WaitTime since={encounter.waitingSince} />
            </Td>
            <Td>
              <Button size="sm" onClick={() => onSelect(encounter.id)}>
                <Stethoscope className="h-3.5 w-3.5" />
                Atender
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
  const { data, isLoading, isError } = useMyAttendanceHistory(page);

  if (isLoading) return <TableSkeleton columns={4} />;
  if (isError)
    return <ErrorMessage message="Não foi possível carregar o histórico." />;
  if (!data || data.items.length === 0) {
    return (
      <EmptyState icon={History} title="Nenhum atendimento realizado ainda" />
    );
  }

  return (
    <>
      <Table>
        <TableHead>
          <Th>Paciente</Th>
          <Th>Risco</Th>
          <Th>Desfecho</Th>
          <Th>Concluído em</Th>
        </TableHead>
        <TableBody>
          {data.items.map((encounter) => (
            <Tr key={encounter.id}>
              <Td>{encounter.patient.name}</Td>
              <Td>
                <RiskBadge level={encounter.riskLevel} />
              </Td>
              <Td>
                {encounter.consultation?.outcome
                  ? OUTCOME_LABELS[encounter.consultation.outcome]
                  : '—'}
              </Td>
              <Td>
                {encounter.consultation?.completedAt
                  ? formatDateTime(encounter.consultation.completedAt)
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

function AttendanceModal({
  encounterId,
  onClose,
}: {
  encounterId: string | null;
  onClose: () => void;
}) {
  const { data: encounter, isLoading } = useAttendanceDetail(encounterId);
  const startAttendance = useStartAttendance();
  const completeAttendance = useCompleteAttendance(encounterId ?? '');

  const [notes, setNotes] = useState('');
  const [diagnosisCid, setDiagnosisCid] = useState('');
  const [outcome, setOutcome] = useState<ConsultationOutcome | ''>('');
  const [requestedWard, setRequestedWard] = useState('');
  const [reportContent, setReportContent] = useState('');
  const [medications, setMedications] = useState<PrescriptionItemInput[]>([]);
  const [examRequests, setExamRequests] = useState<ExamRequestInput[]>([]);
  const [certDaysOff, setCertDaysOff] = useState('');
  const [certCid, setCertCid] = useState('');
  const [certContent, setCertContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (encounter?.status === 'AGUARDANDO_ATENDIMENTO' && encounterId) {
      startAttendance.mutate(encounterId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encounter?.status, encounterId]);

  const canAttend =
    encounter?.status === 'EM_ATENDIMENTO' ||
    encounter?.status === 'AGUARDANDO_ATENDIMENTO';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!outcome) {
      setError('Selecione a conduta / desfecho do atendimento.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    if (!encounter || !outcome) return;
    setError(null);
    const certificate: CertificateInput | undefined =
      certDaysOff || certCid || certContent
        ? {
            daysOff: certDaysOff ? Number(certDaysOff) : undefined,
            cid: certCid || undefined,
            content: certContent || undefined,
          }
        : undefined;
    try {
      await completeAttendance.mutateAsync({
        outcome,
        notes,
        diagnosisCid: diagnosisCid || undefined,
        medications: medications.filter((m) => m.medication.trim()),
        examRequests: examRequests.filter((e) => e.examName.trim()),
        certificate,
        requestedWard: outcome === 'INTERNACAO' ? requestedWard : undefined,
        reportContent: outcome === 'INTERNACAO' ? reportContent : undefined,
      });
      setConfirmOpen(false);
      toast.success(
        `Atendimento concluído — ${OUTCOME_OPTIONS.find((o) => o.value === outcome)?.label}.`,
      );
      onClose();
    } catch (err) {
      setConfirmOpen(false);
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível concluir o atendimento.',
      );
    }
  };

  const triage = encounter?.triage;
  const riskLevel = (triage?.riskLevel ?? null) as RiskLevel | null;

  return (
    <>
      <Modal
        open={!!encounterId}
        onOpenChange={(open) => !open && onClose()}
        title={encounter ? `Atendendo: ${encounter.patient.name}` : 'Atendimento'}
        icon={Stethoscope}
        className="max-w-3xl"
        footer={
          canAttend ? (
            <>
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" form="attendance-form" disabled={completeAttendance.isPending}>
                {completeAttendance.isPending ? 'Salvando...' : 'Finalizar Atendimento'}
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
        {!isLoading && encounter && !canAttend && (
          <p className="text-sm text-foreground-muted">
            Este atendimento já foi concluído (status atual: {encounter.status}).
          </p>
        )}
        {!isLoading && encounter && canAttend && (
          <form id="attendance-form" className="flex flex-col gap-6" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-4 rounded-lg border border-border p-4">
              <p className="text-[12.5px] font-semibold uppercase tracking-wide text-foreground-muted border-b border-border pb-2">
                Sinais Vitais &amp; Triagem
              </p>
              <div>
                <p className="mb-1 text-[11.5px] font-semibold uppercase tracking-wide text-foreground-muted">
                  Queixa Principal
                </p>
                <p className="rounded-lg bg-surface-sunken px-3.5 py-2.5 text-[14px] text-foreground">
                  {triage?.chiefComplaint || '—'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                <VitalStat label="PA" value={triage?.bloodPressure || '—'} />
                <VitalStat
                  label="Temp"
                  value={triage?.temperature != null ? `${triage.temperature} °C` : '—'}
                />
                <VitalStat
                  label="FC"
                  value={triage?.heartRate != null ? `${triage.heartRate} bpm` : '—'}
                />
                <VitalStat
                  label="SpO2"
                  value={triage?.oxygenSaturation != null ? `${triage.oxygenSaturation}%` : '—'}
                />
                <VitalStat
                  label="Classificação Risco"
                  value={riskLevel ? RISK_LABELS[riskLevel] : '—'}
                  valueClassName={riskLevel ? riskTones[riskLevel].text : undefined}
                />
              </div>
              {triage?.allergies && (
                <div>
                  <p className="mb-1 text-[11.5px] font-semibold uppercase tracking-wide text-foreground-muted">
                    Alergias Relatadas
                  </p>
                  <p className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-[14px] font-medium text-danger">
                    {triage.allergies}
                  </p>
                </div>
              )}
            </div>

            <Field label="Evolução Médica / Anamnese e Exame Físico">
              <Textarea
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Descreva detalhadamente a história clínica..."
                className="min-h-32"
              />
            </Field>

            <Field label="Hipótese Diagnóstica (CID 10 Principal)">
              <Input
                value={diagnosisCid}
                onChange={(e) => setDiagnosisCid(e.target.value)}
                placeholder="Ex: J03.9 Amigdalite aguda não especificada (Campo 21/22 do Laudo)"
              />
            </Field>

            <Tabs defaultValue="prescricao">
              <TabsList>
                <TabsTrigger value="prescricao">💊 Prescrição</TabsTrigger>
                <TabsTrigger value="exames">🧪 Exames</TabsTrigger>
                <TabsTrigger value="atestado">📄 Atestado</TabsTrigger>
              </TabsList>

              <TabsContent value="prescricao" className="pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-[14.5px] font-semibold text-foreground">
                    Medicamentos da Receita
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setMedications((prev) => [
                        ...prev,
                        { medication: '', route: 'Oral', dosage: '', quantity: '' },
                      ])
                    }
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Adicionar Medicamento
                  </Button>
                </div>
                <div className="mt-3">
                <Table>
                  <TableHead>
                    <Th>Medicamento</Th>
                    <Th>Via</Th>
                    <Th>Posologia</Th>
                    <Th>Qtd.</Th>
                    <Th />
                  </TableHead>
                  <TableBody>
                    {medications.length === 0 && (
                      <Tr>
                        <Td colSpan={5} className="text-center text-foreground-muted">
                          Nenhum medicamento adicionado à receita.
                        </Td>
                      </Tr>
                    )}
                    {medications.map((item, idx) => (
                      <Tr key={idx}>
                        <Td>
                          <Input
                            value={item.medication}
                            onChange={(e) =>
                              setMedications((prev) =>
                                prev.map((m, i) =>
                                  i === idx ? { ...m, medication: e.target.value } : m,
                                ),
                              )
                            }
                            placeholder="Nome do medicamento"
                          />
                        </Td>
                        <Td>
                          <Select
                            value={item.route}
                            onChange={(e) =>
                              setMedications((prev) =>
                                prev.map((m, i) =>
                                  i === idx ? { ...m, route: e.target.value } : m,
                                ),
                              )
                            }
                          >
                            {MEDICATION_ROUTE_OPTIONS.map((route) => (
                              <option key={route} value={route}>
                                {route}
                              </option>
                            ))}
                          </Select>
                        </Td>
                        <Td>
                          <Input
                            value={item.dosage ?? ''}
                            onChange={(e) =>
                              setMedications((prev) =>
                                prev.map((m, i) =>
                                  i === idx ? { ...m, dosage: e.target.value } : m,
                                ),
                              )
                            }
                            placeholder="Ex: 1cp a cada 8h"
                          />
                        </Td>
                        <Td>
                          <Input
                            value={item.quantity ?? ''}
                            onChange={(e) =>
                              setMedications((prev) =>
                                prev.map((m, i) =>
                                  i === idx ? { ...m, quantity: e.target.value } : m,
                                ),
                              )
                            }
                            placeholder="Ex: 1 cx"
                          />
                        </Td>
                        <Td>
                          <button
                            type="button"
                            onClick={() =>
                              setMedications((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-foreground-subtle transition-colors hover:text-danger"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </Td>
                      </Tr>
                    ))}
                  </TableBody>
                </Table>
                </div>
              </TabsContent>

              <TabsContent value="exames" className="pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-[14.5px] font-semibold text-foreground">
                    Exames Solicitados
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setExamRequests((prev) => [...prev, { examName: '', notes: '' }])
                    }
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Adicionar Exame
                  </Button>
                </div>
                <div className="mt-3">
                <Table>
                  <TableHead>
                    <Th>Exame</Th>
                    <Th>Observações / Justificativa</Th>
                    <Th />
                  </TableHead>
                  <TableBody>
                    {examRequests.length === 0 && (
                      <Tr>
                        <Td colSpan={3} className="text-center text-foreground-muted">
                          Nenhum exame solicitado.
                        </Td>
                      </Tr>
                    )}
                    {examRequests.map((item, idx) => (
                      <Tr key={idx}>
                        <Td>
                          <Input
                            value={item.examName}
                            onChange={(e) =>
                              setExamRequests((prev) =>
                                prev.map((ex, i) =>
                                  i === idx ? { ...ex, examName: e.target.value } : ex,
                                ),
                              )
                            }
                            placeholder="Ex: Hemograma completo"
                          />
                        </Td>
                        <Td>
                          <Input
                            value={item.notes ?? ''}
                            onChange={(e) =>
                              setExamRequests((prev) =>
                                prev.map((ex, i) =>
                                  i === idx ? { ...ex, notes: e.target.value } : ex,
                                ),
                              )
                            }
                            placeholder="Justificativa clínica"
                          />
                        </Td>
                        <Td>
                          <button
                            type="button"
                            onClick={() =>
                              setExamRequests((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-foreground-subtle transition-colors hover:text-danger"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </Td>
                      </Tr>
                    ))}
                  </TableBody>
                </Table>
                </div>
              </TabsContent>

              <TabsContent value="atestado" className="pt-4">
                <div className="flex flex-col gap-4">
                  <Field label="Dias de Afastamento">
                    <Input
                      type="number"
                      min={0}
                      value={certDaysOff}
                      onChange={(e) => setCertDaysOff(e.target.value)}
                      placeholder="Ex: 3"
                    />
                  </Field>
                  <Field label="CID Relacionado">
                    <Input
                      value={certCid}
                      onChange={(e) => setCertCid(e.target.value)}
                      placeholder="Ex: J03.9"
                    />
                  </Field>
                  <Field label="Conteúdo do Atestado">
                    <Textarea
                      value={certContent}
                      onChange={(e) => setCertContent(e.target.value)}
                      placeholder="Texto do atestado médico..."
                    />
                  </Field>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex flex-col gap-3 rounded-lg border border-primary/30 bg-primary-soft p-4">
              <p className="text-[13.5px] font-semibold text-foreground">
                Conduta / Desfecho do Atendimento
              </p>
              <Select
                required
                value={outcome}
                onChange={(e) => setOutcome(e.target.value as ConsultationOutcome)}
              >
                <option value="">-- Selecione o destino do paciente --</option>
                {OUTCOME_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>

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
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirmar conclusão do atendimento"
        description={
          outcome
            ? `Encaminhamento: ${OUTCOME_OPTIONS.find((o) => o.value === outcome)?.label}. Esta ação não pode ser desfeita.`
            : undefined
        }
        confirmLabel="Confirmar"
        variant={outcome === 'ALTA' ? 'success' : 'primary'}
        loading={completeAttendance.isPending}
        onConfirm={handleConfirm}
      />
    </>
  );
}
