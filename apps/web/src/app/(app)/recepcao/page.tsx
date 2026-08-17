'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { UserPlus, PlayCircle, UserRoundSearch, ClipboardCheck } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { StatusBadge, ArrivalUrgencyPill } from '@/components/ui/badge';
import {
  EmptyState,
  ErrorMessage,
  TableSkeleton,
} from '@/components/ui/states';
import { useElapsedTime } from '@/hooks/use-elapsed-time';
import { ApiError } from '@/lib/api-client';
import {
  ARRIVAL_TYPE_LABELS,
  formatAddress,
  formatCpf,
  formatDate,
  formatDateTime,
  normalizeSearchTerm,
} from '@/lib/format';
import { useReceptionQueue, useStartTriage } from '@/lib/queries/reception';
import type { EncounterSummary } from '@/lib/types';

function WaitTime({ since }: { since: string }) {
  return <span>{useElapsedTime(since)}</span>;
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <p className="text-[13.5px] text-foreground">
      <span className="font-semibold text-foreground-muted">{label}:</span>{' '}
      {value || '—'}
    </p>
  );
}

function ConfirmTriageModal({
  encounter,
  onClose,
}: {
  encounter: EncounterSummary | null;
  onClose: () => void;
}) {
  const startTriage = useStartTriage();
  const patient = encounter?.patient;

  return (
    <Modal
      open={!!encounter}
      onOpenChange={(open) => !open && onClose()}
      title="Detalhes do Paciente e Chegada"
      icon={ClipboardCheck}
      headerRight={
        encounter ? <ArrivalUrgencyPill arrivalType={encounter.arrivalType} /> : undefined
      }
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant="success"
            disabled={startTriage.isPending}
            onClick={() => {
              if (!encounter) return;
              startTriage.mutate(encounter.id, {
                onSuccess: () => {
                  toast.success(
                    `Triagem iniciada para ${encounter.patient.name}.`,
                  );
                  onClose();
                },
                onError: (err) => {
                  toast.error(
                    err instanceof ApiError
                      ? err.message
                      : 'Não foi possível iniciar a triagem.',
                  );
                },
              });
            }}
          >
            {startTriage.isPending ? 'Confirmando...' : 'Confirmar e Iniciar Triagem'}
          </Button>
        </>
      }
    >
      {patient && encounter && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <p className="text-[13.5px] font-semibold text-foreground">Dados Pessoais</p>
              <InfoRow label="Nome" value={patient.name} />
              <InfoRow label="CPF" value={formatCpf(patient.cpf)} />
              <InfoRow label="Data Nasc." value={formatDate(patient.birthDate)} />
              <InfoRow label="Nome da Mãe" value={patient.motherName} />
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-[13.5px] font-semibold text-foreground">
                Contato e Documentos
              </p>
              <InfoRow label="Cartão SUS" value={patient.susNumber} />
              <InfoRow label="Telefone" value={patient.phone} />
              <InfoRow label="Prontuário" value={patient.medicalRecordNumber} />
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <p className="text-[13.5px] font-semibold text-foreground">Endereço</p>
            <p className="text-[13.5px] text-foreground">{formatAddress(patient)}</p>
          </div>

          <div className="flex flex-col gap-3 rounded-lg bg-surface-sunken p-4">
            <p className="text-[13.5px] font-semibold text-foreground">Dados da Chegada</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <InfoRow label="Data/Hora Chegada" value={formatDateTime(encounter.arrivedAt)} />
              <InfoRow
                label="Tipo de Chegada"
                value={ARRIVAL_TYPE_LABELS[encounter.arrivalType]}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-[13.5px] font-semibold text-foreground-muted">
                Observações da Recepção:
              </p>
              <div className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[13.5px]">
                {encounter.receptionNotes ? (
                  <span className="text-foreground">{encounter.receptionNotes}</span>
                ) : (
                  <span className="italic text-foreground-subtle">
                    Nenhuma observação registrada.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

function ReceptionRow({
  encounter,
  onStartTriage,
}: {
  encounter: EncounterSummary;
  onStartTriage: (encounter: EncounterSummary) => void;
}) {
  return (
    <Tr>
      <Td>
        <StatusBadge status={encounter.status} />
      </Td>
      <Td>
        <div className="font-medium text-foreground">
          {encounter.patient.name}
        </div>
        <div className="text-[13.5px] text-foreground-muted">
          CPF {formatCpf(encounter.patient.cpf)}
          {encounter.patient.susNumber
            ? ` · SUS ${encounter.patient.susNumber}`
            : ''}
        </div>
      </Td>
      <Td>{formatDateTime(encounter.arrivedAt)}</Td>
      <Td>
        <WaitTime since={encounter.waitingSince} />
      </Td>
      <Td>
        <Button
          size="sm"
          variant="observation"
          onClick={() => onStartTriage(encounter)}
        >
          <PlayCircle className="h-3.5 w-3.5" />
          Iniciar Triagem
        </Button>
      </Td>
    </Tr>
  );
}

export default function ReceptionPage() {
  const { data, isLoading, isError } = useReceptionQueue();
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState('');
  const [triageTarget, setTriageTarget] = useState<EncounterSummary | null>(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    if (!applied) return data;
    const term = normalizeSearchTerm(applied);
    const digits = applied.replace(/\D/g, '');
    return data.filter((encounter) => {
      const patient = encounter.patient;
      return (
        normalizeSearchTerm(patient.name).includes(term) ||
        (digits.length > 0 && patient.cpf.includes(digits)) ||
        (digits.length > 0 && patient.susNumber?.includes(digits))
      );
    });
  }, [data, applied]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Recepção"
        title="Fila de Espera"
        description="Pacientes aguardando registro e encaminhamento para triagem."
        action={
          <Link href="/recepcao/chegada">
            <Button>
              <UserPlus className="h-4 w-4" />
              Registrar Chegada
            </Button>
          </Link>
        }
      />

      <Card>
        <CardBody>
          <SearchInput
            label="Buscar na Fila"
            placeholder="Nome, CPF ou SUS..."
            value={search}
            onChange={setSearch}
            onSearch={() => setApplied(search)}
            onClear={() => setApplied('')}
          />
        </CardBody>
      </Card>

      <Card>
        {isLoading && <TableSkeleton columns={5} />}
        {isError && (
          <ErrorMessage message="Não foi possível carregar a fila." />
        )}
        {!isLoading && !isError && filtered.length === 0 && (
          <EmptyState
            icon={UserRoundSearch}
            title="Nenhum paciente na fila"
            description="Registre uma chegada para começar."
          />
        )}
        {!isLoading && !isError && filtered.length > 0 && (
          <Table>
            <TableHead>
              <Th>Prioridade/Status</Th>
              <Th>Paciente / SUS</Th>
              <Th>Chegada</Th>
              <Th>Tempo de espera</Th>
              <Th>Ação</Th>
            </TableHead>
            <TableBody>
              {filtered.map((encounter) => (
                <ReceptionRow
                  key={encounter.id}
                  encounter={encounter}
                  onStartTriage={setTriageTarget}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <ConfirmTriageModal
        encounter={triageTarget}
        onClose={() => setTriageTarget(null)}
      />
    </div>
  );
}
