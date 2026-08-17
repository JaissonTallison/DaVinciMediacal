'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { History, UserRoundSearch } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/card';
import { Chip, riskTones } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import {
  EmptyState,
  ErrorMessage,
  TableSkeleton,
} from '@/components/ui/states';
import { formatCpf } from '@/lib/format';
import { usePatientSearch } from '@/lib/queries/patients';

export default function PacientesPage() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [search, setSearch] = useState(initialQuery);
  const [applied, setApplied] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = usePatientSearch(applied, page);
  const router = useRouter();

  const runSearch = (value: string) => {
    setApplied(value);
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Gestão"
        title="Histórico de Pacientes"
        description="Consulte o histórico assistencial completo de qualquer paciente."
      />

      <Card>
        <CardBody>
          <SearchInput
            label="Buscar Paciente por Nome ou CPF"
            placeholder="Digite o nome ou CPF para filtrar a lista..."
            value={search}
            onChange={setSearch}
            onSearch={() => runSearch(search)}
            onClear={() => runSearch('')}
          />
        </CardBody>
      </Card>

      <Card>
        {isLoading && <TableSkeleton columns={4} />}
        {isError && (
          <ErrorMessage message="Não foi possível carregar os pacientes." />
        )}
        {!isLoading && !isError && (!data || data.items.length === 0) && (
          <EmptyState
            icon={UserRoundSearch}
            title="Nenhum paciente encontrado"
          />
        )}
        {!isLoading && !isError && data && data.items.length > 0 && (
          <Table>
            <TableHead>
              <Th>Nome Completo</Th>
              <Th>CPF</Th>
              <Th>Status</Th>
              <Th>Ação</Th>
            </TableHead>
            <TableBody>
              {data.items.map((patient) => {
                const latestStatus = patient.encounters?.[0]?.status;
                const isActiveEncounter =
                  latestStatus && latestStatus !== 'FINALIZADO';
                return (
                  <Tr key={patient.id}>
                    <Td className="font-medium text-foreground">
                      {patient.name}
                    </Td>
                    <Td>{formatCpf(patient.cpf)}</Td>
                    <Td>
                      <Chip tone={isActiveEncounter ? riskTones.AZUL : riskTones.VERDE}>
                        {isActiveEncounter ? 'Em atendimento' : 'Ativo'}
                      </Chip>
                    </Td>
                    <Td>
                      <Button
                        size="sm"
                        onClick={() => router.push(`/pacientes/${patient.id}`)}
                      >
                        <History className="h-3.5 w-3.5" />
                        Ver Histórico
                      </Button>
                    </Td>
                  </Tr>
                );
              })}
            </TableBody>
          </Table>
        )}
        {data && data.items.length > 0 && (
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            totalPages={data.totalPages}
            onPageChange={setPage}
          />
        )}
      </Card>
    </div>
  );
}
