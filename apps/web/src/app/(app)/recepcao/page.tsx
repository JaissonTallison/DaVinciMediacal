'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { UserPlus, PlayCircle, UserRoundSearch } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { StatusBadge } from '@/components/ui/badge';
import {
  EmptyState,
  ErrorMessage,
  TableSkeleton,
} from '@/components/ui/states';
import { useElapsedTime } from '@/hooks/use-elapsed-time';
import { formatCpf, formatDateTime, normalizeSearchTerm } from '@/lib/format';
import { useReceptionQueue, useStartTriage } from '@/lib/queries/reception';
import type { EncounterSummary } from '@/lib/types';

function WaitTime({ since }: { since: string }) {
  return <span>{useElapsedTime(since)}</span>;
}

function ReceptionRow({ encounter }: { encounter: EncounterSummary }) {
  const startTriage = useStartTriage();

  return (
    <Tr>
      <Td>
        <StatusBadge status={encounter.status} />
      </Td>
      <Td>
        <div className="font-medium text-foreground">
          {encounter.patient.name}
        </div>
        <div className="text-xs text-foreground-muted">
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
          disabled={startTriage.isPending}
          onClick={() => startTriage.mutate(encounter.id)}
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
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-semibold text-foreground">
          Fila de Espera da Recepção
        </h1>
        <Link href="/recepcao/chegada">
          <Button>
            <UserPlus className="h-4 w-4" />
            Registrar Chegada
          </Button>
        </Link>
      </div>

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
                <ReceptionRow key={encounter.id} encounter={encounter} />
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
