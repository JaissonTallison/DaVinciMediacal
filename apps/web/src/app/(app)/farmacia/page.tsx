'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Pill, PackageCheck, History } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PageHeader } from '@/components/ui/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import {
  EmptyState,
  ErrorMessage,
  TableSkeleton,
} from '@/components/ui/states';
import { ApiError } from '@/lib/api-client';
import { calculateAge, formatDateTime } from '@/lib/format';
import {
  useDispensePrescription,
  usePharmacyHistory,
  usePharmacyQueue,
} from '@/lib/queries/pharmacy';
import type { PharmacyPrescription } from '@/lib/types';

export default function FarmaciaPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Farmácia"
        title="Dispensação de Medicamentos"
        description="Prescrições feitas pelos médicos, aguardando entrega ao paciente."
      />

      <Card>
        <Tabs defaultValue="fila">
          <div className="px-5 pt-2">
            <TabsList>
              <TabsTrigger value="fila">Fila de Dispensação</TabsTrigger>
              <TabsTrigger value="historico">Histórico</TabsTrigger>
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
  const { data, isLoading, isError } = usePharmacyQueue();
  const dispense = useDispensePrescription();
  const [target, setTarget] = useState<PharmacyPrescription | null>(null);

  const handleDispense = () => {
    if (!target) return;
    dispense.mutate(target.id, {
      onSuccess: () => {
        toast.success(
          `${target.medication} dispensado para ${target.patient.name}.`,
        );
        setTarget(null);
      },
      onError: (err) => {
        toast.error(
          err instanceof ApiError
            ? err.message
            : 'Não foi possível dispensar o medicamento.',
        );
        setTarget(null);
      },
    });
  };

  if (isLoading) return <TableSkeleton columns={6} />;
  if (isError)
    return <ErrorMessage message="Não foi possível carregar a fila." />;
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={PackageCheck}
        title="Nenhum medicamento aguardando dispensação"
        description="Prescrições concluídas pelo médico aparecem aqui."
      />
    );
  }

  return (
    <>
      <Table>
        <TableHead>
          <Th>Paciente</Th>
          <Th>Medicamento</Th>
          <Th>Via / Posologia / Qtd.</Th>
          <Th>Prescrito por</Th>
          <Th>Data</Th>
          <Th>Ação</Th>
        </TableHead>
        <TableBody>
          {data.map((item) => (
            <Tr key={item.id}>
              <Td>
                <div className="font-medium text-foreground">{item.patient.name}</div>
                <div className="text-[13.5px] text-foreground-muted">
                  {calculateAge(item.patient.birthDate)} anos
                </div>
              </Td>
              <Td className="font-medium text-foreground">{item.medication}</Td>
              <Td>
                {[item.route, item.dosage, item.quantity].filter(Boolean).join(' · ')}
              </Td>
              <Td>{item.prescribedByName}</Td>
              <Td>{formatDateTime(item.createdAt)}</Td>
              <Td>
                <Button size="sm" variant="success" onClick={() => setTarget(item)}>
                  <PackageCheck className="h-3.5 w-3.5" />
                  Dispensar
                </Button>
              </Td>
            </Tr>
          ))}
        </TableBody>
      </Table>

      <ConfirmDialog
        open={!!target}
        onOpenChange={(open) => !open && setTarget(null)}
        title="Confirmar dispensação"
        description={
          target
            ? `Confirma a entrega de ${target.medication} para ${target.patient.name}?`
            : undefined
        }
        confirmLabel="Confirmar Dispensação"
        variant="success"
        icon={Pill}
        loading={dispense.isPending}
        onConfirm={handleDispense}
      />
    </>
  );
}

function HistoryTab() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = usePharmacyHistory(page);

  if (isLoading) return <TableSkeleton columns={5} />;
  if (isError)
    return <ErrorMessage message="Não foi possível carregar o histórico." />;
  if (!data || data.items.length === 0) {
    return (
      <EmptyState icon={History} title="Nenhuma dispensação registrada ainda" />
    );
  }

  return (
    <>
      <Table>
        <TableHead>
          <Th>Paciente</Th>
          <Th>Medicamento</Th>
          <Th>Dispensado por</Th>
          <Th>Dispensado em</Th>
        </TableHead>
        <TableBody>
          {data.items.map((item) => (
            <Tr key={item.id}>
              <Td>{item.patient.name}</Td>
              <Td>{item.medication}</Td>
              <Td>{item.dispensedByName ?? '—'}</Td>
              <Td>{item.dispensedAt ? formatDateTime(item.dispensedAt) : '—'}</Td>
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
