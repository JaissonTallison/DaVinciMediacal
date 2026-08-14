'use client';

import { useRouter } from 'next/navigation';
import { Stethoscope } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { RiskBadge, riskAccentClass } from '@/components/ui/badge';
import {
  EmptyState,
  ErrorMessage,
  TableSkeleton,
} from '@/components/ui/states';
import { ClipboardCheck, History } from 'lucide-react';
import { useElapsedTime } from '@/hooks/use-elapsed-time';
import { calculateAge, formatDateTime, OUTCOME_LABELS } from '@/lib/format';
import {
  useAttendanceQueue,
  useMyAttendanceHistory,
} from '@/lib/queries/attendance';
import { useAuth } from '@/lib/auth-context';
import { ROLE_LABELS } from '@/lib/format';

function WaitTime({ since }: { since: string }) {
  return <span>{useElapsedTime(since)}</span>;
}

export default function AtendimentoPage() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-foreground">
          Painel de Atendimento Médico
        </h1>
        {user && (
          <p className="text-sm text-foreground-muted">
            {user.name} · {ROLE_LABELS[user.role]}
          </p>
        )}
      </div>

      <Card>
        <Tabs defaultValue="fila">
          <div className="px-5 pt-2">
            <TabsList>
              <TabsTrigger value="fila">Fila de Espera</TabsTrigger>
              <TabsTrigger value="historico">Meu Histórico</TabsTrigger>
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
  const { data, isLoading, isError } = useAttendanceQueue();
  const router = useRouter();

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
              <div className="text-xs text-foreground-muted">
                {calculateAge(encounter.patient.birthDate)} anos
              </div>
            </Td>
            <Td>
              <WaitTime since={encounter.waitingSince} />
            </Td>
            <Td>
              <Button
                size="sm"
                onClick={() => router.push(`/atendimento/${encounter.id}`)}
              >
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
  const { data, isLoading, isError } = useMyAttendanceHistory();

  if (isLoading) return <TableSkeleton columns={4} />;
  if (isError)
    return <ErrorMessage message="Não foi possível carregar o histórico." />;
  if (!data || data.length === 0) {
    return (
      <EmptyState icon={History} title="Nenhum atendimento realizado ainda" />
    );
  }

  return (
    <Table>
      <TableHead>
        <Th>Paciente</Th>
        <Th>Risco</Th>
        <Th>Desfecho</Th>
        <Th>Concluído em</Th>
      </TableHead>
      <TableBody>
        {data.map((encounter) => (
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
  );
}
