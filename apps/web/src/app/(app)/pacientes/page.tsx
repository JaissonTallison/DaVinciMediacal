'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { History } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { EmptyState, ErrorMessage, Loading } from '@/components/ui/states';
import { formatCpf } from '@/lib/format';
import { usePatientSearch } from '@/lib/queries/patients';

export default function PacientesPage() {
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState('');
  const { data, isLoading, isError } = usePatientSearch(applied);
  const router = useRouter();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-foreground">
        Consultar Histórico do Paciente
      </h1>

      <Card>
        <CardBody>
          <SearchInput
            label="Buscar Paciente por Nome ou CPF"
            placeholder="Digite o nome ou CPF para filtrar a lista..."
            value={search}
            onChange={setSearch}
            onSearch={() => setApplied(search)}
            onClear={() => setApplied('')}
          />
        </CardBody>
      </Card>

      <Card>
        {isLoading && <Loading />}
        {isError && (
          <ErrorMessage message="Não foi possível carregar os pacientes." />
        )}
        {!isLoading && !isError && (!data || data.length === 0) && (
          <EmptyState title="Nenhum paciente encontrado" />
        )}
        {!isLoading && !isError && data && data.length > 0 && (
          <Table>
            <TableHead>
              <Th>Nome Completo</Th>
              <Th>CPF</Th>
              <Th>Status</Th>
              <Th>Ação</Th>
            </TableHead>
            <TableBody>
              {data.map((patient) => {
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
                      <span
                        className={
                          isActiveEncounter
                            ? 'inline-flex items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary'
                            : 'inline-flex items-center rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success'
                        }
                      >
                        {isActiveEncounter ? 'Em atendimento' : 'Ativo'}
                      </span>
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
      </Card>
    </div>
  );
}
