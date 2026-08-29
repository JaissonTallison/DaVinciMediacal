'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  CalendarPlus,
  CheckCircle2,
  History,
  Inbox,
  LogIn,
  Smile,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PageHeader } from '@/components/ui/page-header';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { SearchInput } from '@/components/ui/search-input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { EmptyState, ErrorMessage, Loading, TableSkeleton } from '@/components/ui/states';
import { ApiError } from '@/lib/api-client';
import {
  calculateAge,
  DENTAL_DEMAND_LABELS,
  DENTAL_STATUS_LABELS,
  formatDateTime,
} from '@/lib/format';
import { useAuth } from '@/lib/auth-context';
import { usePatientSearch } from '@/lib/queries/patients';
import { useProfessionalStaffPicker } from '@/lib/queries/professionals';
import {
  useCancelDentalAppointment,
  useCheckInDentalAppointment,
  useCompleteDentalEncounter,
  useCreateDentalAppointment,
  useDentalAppointments,
  useDentalDetail,
  useDentalHistory,
  useDentalQueue,
  useRegisterDentalArrival,
  useStartDentalEncounter,
} from '@/lib/queries/dental';
import type { DentalAppointment, Patient } from '@/lib/types';

export default function OdontologiaPage() {
  const { user } = useAuth();
  const isDentista = user?.role === 'DENTISTA';
  const isRecepcao =
    user?.role === 'RECEPCIONISTA' || user?.role === 'GESTOR' || user?.role === 'ADMIN';

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Odontologia"
        title="Atendimento Odontológico"
        description="Demanda livre e agendamentos da Unidade Básica de Saúde."
      />

      <Card>
        <Tabs defaultValue="fila">
          <div className="px-5 pt-2">
            <TabsList>
              <TabsTrigger value="fila">Fila de Atendimento</TabsTrigger>
              <TabsTrigger value="agendamentos">Agendamentos</TabsTrigger>
              <TabsTrigger value="historico">Histórico</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="fila">
            <QueueTab isDentista={isDentista} isRecepcao={isRecepcao} />
          </TabsContent>
          <TabsContent value="agendamentos">
            <AppointmentsTab isRecepcao={isRecepcao} />
          </TabsContent>
          <TabsContent value="historico">
            <HistoryTab />
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}

/* ---------- Fila de Atendimento ---------- */

function QueueTab({
  isDentista,
  isRecepcao,
}: {
  isDentista: boolean;
  isRecepcao: boolean;
}) {
  const { data, isLoading, isError } = useDentalQueue();
  const [arrivalOpen, setArrivalOpen] = useState(false);
  const [encounterId, setEncounterId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 p-5">
      {isRecepcao && (
        <div className="flex justify-end">
          <Button onClick={() => setArrivalOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Registrar Chegada (Demanda Livre)
          </Button>
        </div>
      )}

      {isLoading && <TableSkeleton columns={4} />}
      {isError && <ErrorMessage message="Não foi possível carregar a fila." />}
      {!isLoading && !isError && (!data || data.length === 0) && (
        <EmptyState
          icon={Inbox}
          title="Nenhum paciente aguardando atendimento odontológico"
        />
      )}
      {!isLoading && !isError && data && data.length > 0 && (
        <Table>
          <TableHead>
            <Th>Paciente</Th>
            <Th>Demanda</Th>
            <Th>Status</Th>
            <Th>Ação</Th>
          </TableHead>
          <TableBody>
            {data.map((encounter) => (
              <Tr key={encounter.id}>
                <Td>
                  <div className="font-medium text-foreground">{encounter.patient.name}</div>
                  <div className="text-[13.5px] text-foreground-muted">
                    {calculateAge(encounter.patient.birthDate)} anos
                  </div>
                </Td>
                <Td>{DENTAL_DEMAND_LABELS[encounter.demandType]}</Td>
                <Td>{DENTAL_STATUS_LABELS[encounter.status]}</Td>
                <Td>
                  {isDentista ? (
                    <Button size="sm" onClick={() => setEncounterId(encounter.id)}>
                      <Smile className="h-3.5 w-3.5" />
                      Atender
                    </Button>
                  ) : (
                    '—'
                  )}
                </Td>
              </Tr>
            ))}
          </TableBody>
        </Table>
      )}

      <RegisterArrivalModal open={arrivalOpen} onClose={() => setArrivalOpen(false)} />
      <ConsultationModal
        key={encounterId ?? 'closed'}
        encounterId={encounterId}
        onClose={() => setEncounterId(null)}
      />
    </div>
  );
}

function RegisterArrivalModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { data: searchResult, isLoading } = usePatientSearch(query, 1);
  const registerArrival = useRegisterDentalArrival();

  const handleClose = () => {
    setSearch('');
    setQuery('');
    setReason('');
    setError(null);
    onClose();
  };

  const handleSelect = async (patient: Patient) => {
    setError(null);
    try {
      await registerArrival.mutateAsync({ patientId: patient.id, reason: reason || undefined });
      toast.success(`Chegada odontológica registrada para ${patient.name}.`);
      handleClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Não foi possível registrar a chegada.',
      );
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => !next && handleClose()}
      title="Registrar Chegada — Demanda Livre"
      description="Busque o paciente já cadastrado na recepção."
      icon={UserPlus}
      className="max-w-2xl"
    >
      <div className="flex flex-col gap-4">
        {error && (
          <div className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">{error}</div>
        )}
        <Field label="Motivo da consulta (opcional)">
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ex.: dor de dente, avaliação de rotina..."
          />
        </Field>
        <SearchInput
          label="Nome, CPF ou SUS do paciente"
          placeholder="Digite para buscar..."
          value={search}
          onChange={setSearch}
          onSearch={() => setQuery(search)}
          onClear={() => {
            setSearch('');
            setQuery('');
          }}
        />
        {isLoading && <TableSkeleton columns={3} rows={2} />}
        {!isLoading && query && (searchResult?.items.length ?? 0) === 0 && (
          <EmptyState icon={UserPlus} title="Nenhum paciente encontrado" />
        )}
        {!isLoading && (searchResult?.items.length ?? 0) > 0 && (
          <Table>
            <TableHead>
              <Th>Nome</Th>
              <Th>Nascimento</Th>
              <Th>Ação</Th>
            </TableHead>
            <TableBody>
              {searchResult!.items.map((patient) => (
                <Tr key={patient.id}>
                  <Td>{patient.name}</Td>
                  <Td>{calculateAge(patient.birthDate)} anos</Td>
                  <Td>
                    <Button
                      size="sm"
                      disabled={registerArrival.isPending}
                      onClick={() => handleSelect(patient)}
                    >
                      Registrar Chegada
                    </Button>
                  </Td>
                </Tr>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </Modal>
  );
}

function ConsultationModal({
  encounterId,
  onClose,
}: {
  encounterId: string | null;
  onClose: () => void;
}) {
  const { data: encounter, isLoading } = useDentalDetail(encounterId);
  const startEncounter = useStartDentalEncounter();
  const completeEncounter = useCompleteDentalEncounter(encounterId ?? '');

  const [procedure, setProcedure] = useState('');
  const [teeth, setTeeth] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (encounter?.status === 'AGUARDANDO' && encounterId) {
      startEncounter.mutate(encounterId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encounter?.status, encounterId]);

  const canAttend = encounter?.status === 'EM_ATENDIMENTO' || encounter?.status === 'AGUARDANDO';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!procedure.trim()) {
      setError('Informe o procedimento realizado.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    setError(null);
    try {
      await completeEncounter.mutateAsync({
        procedure,
        teeth: teeth || undefined,
        notes: notes || undefined,
      });
      setConfirmOpen(false);
      toast.success('Atendimento odontológico concluído.');
      onClose();
    } catch (err) {
      setConfirmOpen(false);
      setError(
        err instanceof ApiError ? err.message : 'Não foi possível concluir o atendimento.',
      );
    }
  };

  return (
    <>
      <Modal
        open={!!encounterId}
        onOpenChange={(open) => !open && onClose()}
        title={encounter ? `Atendendo: ${encounter.patient.name}` : 'Atendimento Odontológico'}
        icon={Smile}
        className="max-w-xl"
        footer={
          canAttend ? (
            <>
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" form="dental-form" disabled={completeEncounter.isPending}>
                {completeEncounter.isPending ? 'Salvando...' : 'Finalizar Atendimento'}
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
          <form id="dental-form" className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {error && (
              <div className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">
                {error}
              </div>
            )}
            {encounter.reason && (
              <div>
                <p className="mb-1 text-[11.5px] font-semibold uppercase tracking-wide text-foreground-muted">
                  Motivo relatado
                </p>
                <p className="rounded-lg bg-surface-sunken px-3.5 py-2.5 text-[14px] text-foreground">
                  {encounter.reason}
                </p>
              </div>
            )}
            <Field label="Procedimento realizado">
              <Input
                required
                value={procedure}
                onChange={(e) => setProcedure(e.target.value)}
                placeholder="Ex.: Restauração, extração, profilaxia..."
              />
            </Field>
            <Field label="Dente(s) tratado(s)">
              <Input
                value={teeth}
                onChange={(e) => setTeeth(e.target.value)}
                placeholder="Ex.: 11, 12, 21 (notação FDI)"
              />
            </Field>
            <Field label="Observações">
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Opcional"
              />
            </Field>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Finalizar atendimento"
        description="Confirma a conclusão deste atendimento odontológico?"
        confirmLabel="Finalizar"
        icon={CheckCircle2}
        loading={completeEncounter.isPending}
        onConfirm={handleConfirm}
      />
    </>
  );
}

/* ---------- Agendamentos ---------- */

function AppointmentsTab({ isRecepcao }: { isRecepcao: boolean }) {
  const { data, isLoading, isError } = useDentalAppointments();
  const [newOpen, setNewOpen] = useState(false);
  const checkIn = useCheckInDentalAppointment();
  const cancel = useCancelDentalAppointment();
  const [cancelTarget, setCancelTarget] = useState<DentalAppointment | null>(null);

  const handleCheckIn = (appointment: DentalAppointment) => {
    checkIn.mutate(appointment.id, {
      onSuccess: () => toast.success(`Chegada registrada para ${appointment.patient.name}.`),
      onError: (err) =>
        toast.error(
          err instanceof ApiError ? err.message : 'Não foi possível registrar a chegada.',
        ),
    });
  };

  const handleCancel = () => {
    if (!cancelTarget) return;
    cancel.mutate(cancelTarget.id, {
      onSuccess: () => {
        toast.success('Agendamento cancelado.');
        setCancelTarget(null);
      },
      onError: (err) => {
        toast.error(
          err instanceof ApiError ? err.message : 'Não foi possível cancelar o agendamento.',
        );
        setCancelTarget(null);
      },
    });
  };

  return (
    <div className="flex flex-col gap-4 p-5">
      {isRecepcao && (
        <div className="flex justify-end">
          <Button onClick={() => setNewOpen(true)}>
            <CalendarPlus className="h-4 w-4" />
            Novo Agendamento
          </Button>
        </div>
      )}

      {isLoading && <TableSkeleton columns={5} />}
      {isError && <ErrorMessage message="Não foi possível carregar os agendamentos." />}
      {!isLoading && !isError && (!data || data.length === 0) && (
        <EmptyState icon={CalendarPlus} title="Nenhum agendamento odontológico" />
      )}
      {!isLoading && !isError && data && data.length > 0 && (
        <Table>
          <TableHead>
            <Th>Paciente</Th>
            <Th>Dentista</Th>
            <Th>Data/Hora</Th>
            <Th>Status</Th>
            <Th>Ação</Th>
          </TableHead>
          <TableBody>
            {data.map((appointment) => (
              <Tr key={appointment.id}>
                <Td>{appointment.patient.name}</Td>
                <Td>{appointment.dentistName ?? '—'}</Td>
                <Td>{formatDateTime(appointment.scheduledAt)}</Td>
                <Td>
                  {appointment.status === 'AGENDADO'
                    ? 'Agendado'
                    : appointment.status === 'ATENDIDO'
                      ? 'Atendido'
                      : 'Cancelado'}
                </Td>
                <Td>
                  {appointment.status === 'AGENDADO' && isRecepcao ? (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="success"
                        disabled={checkIn.isPending}
                        onClick={() => handleCheckIn(appointment)}
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        Paciente Chegou
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setCancelTarget(appointment)}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancelar
                      </Button>
                    </div>
                  ) : (
                    '—'
                  )}
                </Td>
              </Tr>
            ))}
          </TableBody>
        </Table>
      )}

      <NewAppointmentModal open={newOpen} onClose={() => setNewOpen(false)} />

      <ConfirmDialog
        open={!!cancelTarget}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Cancelar agendamento"
        description={
          cancelTarget
            ? `Confirma o cancelamento do agendamento de ${cancelTarget.patient.name}?`
            : undefined
        }
        confirmLabel="Cancelar Agendamento"
        variant="danger"
        loading={cancel.isPending}
        onConfirm={handleCancel}
      />
    </div>
  );
}

function NewAppointmentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [dentistId, setDentistId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { data: searchResult, isLoading } = usePatientSearch(query, 1);
  const { data: dentists } = useProfessionalStaffPicker('Cirurgião(ã)-Dentista');
  const createAppointment = useCreateDentalAppointment();

  const handleClose = () => {
    setSearch('');
    setQuery('');
    setSelectedPatient(null);
    setDentistId('');
    setScheduledAt('');
    setNotes('');
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedPatient) {
      setError('Selecione o paciente.');
      return;
    }
    if (!scheduledAt) {
      setError('Informe a data e horário do agendamento.');
      return;
    }
    try {
      await createAppointment.mutateAsync({
        patientId: selectedPatient.id,
        dentistId: dentistId || undefined,
        scheduledAt: new Date(scheduledAt).toISOString(),
        notes: notes || undefined,
      });
      toast.success(`Agendamento criado para ${selectedPatient.name}.`);
      handleClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Não foi possível criar o agendamento.',
      );
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => !next && handleClose()}
      title="Novo Agendamento Odontológico"
      icon={CalendarPlus}
      className="max-w-2xl"
      footer={
        <>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button type="submit" form="new-appointment-form" disabled={createAppointment.isPending}>
            {createAppointment.isPending ? 'Salvando...' : 'Criar Agendamento'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {error && (
          <div className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">{error}</div>
        )}

        {selectedPatient ? (
          <div className="flex items-center justify-between rounded-lg border border-border bg-surface-sunken px-3.5 py-2.5">
            <div>
              <p className="text-[14px] font-medium text-foreground">{selectedPatient.name}</p>
              <p className="text-[13px] text-foreground-muted">
                {calculateAge(selectedPatient.birthDate)} anos
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setSelectedPatient(null)}
            >
              Trocar
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <SearchInput
              label="Buscar paciente (nome, CPF ou SUS)"
              placeholder="Digite para buscar..."
              value={search}
              onChange={setSearch}
              onSearch={() => setQuery(search)}
              onClear={() => {
                setSearch('');
                setQuery('');
              }}
            />
            {isLoading && <TableSkeleton columns={2} rows={2} />}
            {!isLoading && query && (searchResult?.items.length ?? 0) === 0 && (
              <EmptyState icon={UserPlus} title="Nenhum paciente encontrado" />
            )}
            {!isLoading && (searchResult?.items.length ?? 0) > 0 && (
              <Table>
                <TableBody>
                  {searchResult!.items.map((patient) => (
                    <Tr key={patient.id}>
                      <Td>{patient.name}</Td>
                      <Td>{calculateAge(patient.birthDate)} anos</Td>
                      <Td>
                        <Button size="sm" type="button" onClick={() => setSelectedPatient(patient)}>
                          Selecionar
                        </Button>
                      </Td>
                    </Tr>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        )}

        <form
          id="new-appointment-form"
          className="flex flex-col gap-4"
          onSubmit={handleSubmit}
        >
          <Field label="Dentista (opcional)">
            <Select value={dentistId} onChange={(e) => setDentistId(e.target.value)}>
              <option value="">Sem preferência</option>
              {dentists?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Data e horário">
            <Input
              required
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </Field>
          <Field label="Observações">
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Opcional"
            />
          </Field>
        </form>
      </div>
    </Modal>
  );
}

/* ---------- Histórico ---------- */

function HistoryTab() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useDentalHistory(page);

  if (isLoading) return <TableSkeleton columns={5} />;
  if (isError) return <ErrorMessage message="Não foi possível carregar o histórico." />;
  if (!data || data.items.length === 0) {
    return <EmptyState icon={History} title="Nenhum atendimento odontológico concluído ainda" />;
  }

  return (
    <>
      <Table>
        <TableHead>
          <Th>Paciente</Th>
          <Th>Demanda</Th>
          <Th>Procedimento</Th>
          <Th>Dente(s)</Th>
          <Th>Concluído em</Th>
        </TableHead>
        <TableBody>
          {data.items.map((encounter) => (
            <Tr key={encounter.id}>
              <Td>{encounter.patient.name}</Td>
              <Td>{DENTAL_DEMAND_LABELS[encounter.demandType]}</Td>
              <Td>{encounter.procedure ?? '—'}</Td>
              <Td>{encounter.teeth ?? '—'}</Td>
              <Td>{encounter.completedAt ? formatDateTime(encounter.completedAt) : '—'}</Td>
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
