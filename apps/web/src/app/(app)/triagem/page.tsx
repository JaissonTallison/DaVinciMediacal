'use client';

import { useRouter } from 'next/navigation';
import { ClipboardList } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { RiskBadge } from '@/components/ui/badge';
import { EmptyState, ErrorMessage, Loading } from '@/components/ui/states';
import { useElapsedTime } from '@/hooks/use-elapsed-time';
import { calculateAge, formatDateTime } from '@/lib/format';
import { useTriageHistory, useTriageQueue } from '@/lib/queries/triage';

function WaitTime({ since }: { since: string }) {
  return <span>{useElapsedTime(since)}</span>;
}

export default function TriagemPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-foreground">
        Classificação de Risco (Triagem)
      </h1>

      <Card>
        <Tabs defaultValue="fila">
          <div className="px-5 pt-2">
            <TabsList>
              <TabsTrigger value="fila">Fila de Espera</TabsTrigger>
              <TabsTrigger value="historico">Histórico de Triagens</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="fila">
            <QueueTab />
          </TabsContent>
          <TabsContent value="historico">
            <HistoryTab />
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}

function QueueTab() {
  const { data, isLoading, isError } = useTriageQueue();
  const router = useRouter();

  if (isLoading) return <Loading />;
  if (isError)
    return <ErrorMessage message="Não foi possível carregar a fila." />;
  if (!data || data.length === 0) {
    return (
      <EmptyState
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
              <div className="text-xs text-foreground-muted">
                {calculateAge(encounter.patient.birthDate)} anos · chegada{' '}
                {formatDateTime(encounter.arrivedAt)}
              </div>
            </Td>
            <Td>
              <RiskBadge level={encounter.riskLevel} />
            </Td>
            <Td>
              <Button
                size="sm"
                onClick={() => router.push(`/triagem/${encounter.id}`)}
              >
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
  const { data, isLoading, isError } = useTriageHistory();

  if (isLoading) return <Loading />;
  if (isError)
    return <ErrorMessage message="Não foi possível carregar o histórico." />;
  if (!data || data.length === 0) {
    return <EmptyState title="Nenhuma triagem registrada ainda" />;
  }

  return (
    <Table>
      <TableHead>
        <Th>Paciente</Th>
        <Th>Risco</Th>
        <Th>Profissional</Th>
        <Th>Concluída em</Th>
      </TableHead>
      <TableBody>
        {data.map((encounter) => (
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
  );
}
