'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CalendarDays, Trash2 } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Select } from '@/components/ui/field';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { EmptyState, ErrorMessage, Loading } from '@/components/ui/states';
import { ApiError } from '@/lib/api-client';
import { DAY_LABELS } from '@/lib/format';
import { useProfessionals } from '@/lib/queries/professionals';
import {
  useCreateScheduleBlock,
  useDeleteScheduleBlock,
  useScheduleBlocks,
} from '@/lib/queries/schedules';
import { useAuth } from '@/lib/auth-context';
import type { DayOfWeek } from '@/lib/types';

const DAY_OPTIONS: DayOfWeek[] = [
  'SEGUNDA',
  'TERCA',
  'QUARTA',
  'QUINTA',
  'SEXTA',
  'SABADO',
  'DOMINGO',
];

export default function GradePage() {
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'GESTOR';

  const { data: professionalsPage, isLoading: loadingProfessionals } =
    useProfessionals('', '', 'active', 1, 200);
  const professionals = useMemo(
    () => professionalsPage?.items ?? [],
    [professionalsPage],
  );

  const { data: allBlocks } = useScheduleBlocks();
  const countByProfessional = useMemo(() => {
    const counts = new Map<string, number>();
    for (const block of allBlocks ?? []) {
      counts.set(block.professionalId, (counts.get(block.professionalId) ?? 0) + 1);
    }
    return counts;
  }, [allBlocks]);

  const [professionalId, setProfessionalId] = useState('');
  const selectedId = professionalId || professionals[0]?.id || '';

  const { data: blocks, isLoading, isError } = useScheduleBlocks(selectedId);
  const createBlock = useCreateScheduleBlock();
  const deleteBlock = useDeleteScheduleBlock();

  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>('SEGUNDA');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedId) return;
    try {
      await createBlock.mutateAsync({
        professionalId: selectedId,
        dayOfWeek,
        startTime,
        endTime,
      });
      toast.success('Horário adicionado à grade.');
      setStartTime('');
      setEndTime('');
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Não foi possível adicionar o horário.',
      );
    }
  };

  const handleDelete = (id: string) => {
    deleteBlock.mutate(id, {
      onSuccess: () => toast.success('Horário removido da grade.'),
      onError: (err) =>
        toast.error(err instanceof ApiError ? err.message : 'Não foi possível remover.'),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-[22px] font-semibold tracking-tight text-foreground sm:text-[24px]">
        Gerenciamento de Grade de Horários
      </h1>

      <Card>
        <CardBody>
          {loadingProfessionals ? (
            <Loading />
          ) : (
            <Field label="Selecione o Profissional">
              <Select
                value={selectedId}
                onChange={(e) => setProfessionalId(e.target.value)}
              >
                {professionals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({countByProfessional.get(p.id) ?? 0} horários)
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </CardBody>
      </Card>

      {!loadingProfessionals && professionals.length === 0 && (
        <Card>
          <CardBody>
            <EmptyState
              icon={CalendarDays}
              title="Nenhum profissional cadastrado"
              description="Cadastre profissionais em Gestão → Profissionais para montar a grade."
            />
          </CardBody>
        </Card>
      )}

      {selectedId && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
          <Card>
            <CardHeader title="Adicionar Novo Bloco" />
            <CardBody>
              {canManage ? (
                <form className="flex flex-col gap-4" onSubmit={handleAdd}>
                  <Field label="Dia da Semana">
                    <Select
                      required
                      value={dayOfWeek}
                      onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}
                    >
                      {DAY_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {DAY_LABELS[d]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Hora de Início">
                    <input
                      required
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full min-h-11 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[14.5px] text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15"
                    />
                  </Field>
                  <Field label="Hora de Fim">
                    <input
                      required
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full min-h-11 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[14.5px] text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15"
                    />
                  </Field>

                  {error && <p className="text-sm text-danger">{error}</p>}

                  <Button type="submit" className="w-full" disabled={createBlock.isPending}>
                    {createBlock.isPending ? 'Adicionando...' : 'Adicionar Horário'}
                  </Button>
                </form>
              ) : (
                <p className="text-sm text-foreground-muted">
                  Apenas administradores e gestores podem editar a grade.
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Grade Atual" />
            {isLoading && <Loading />}
            {isError && <ErrorMessage message="Não foi possível carregar a grade." />}
            {!isLoading && !isError && (!blocks || blocks.length === 0) && (
              <CardBody>
                <EmptyState
                  icon={CalendarDays}
                  title="Nenhum horário cadastrado"
                  description={canManage ? 'Adicione um bloco ao lado.' : undefined}
                />
              </CardBody>
            )}
            {!isLoading && !isError && blocks && blocks.length > 0 && (
              <Table>
                <TableHead>
                  <Th>Dia da Semana</Th>
                  <Th>Início</Th>
                  <Th>Fim</Th>
                  {canManage && <Th>Ações</Th>}
                </TableHead>
                <TableBody>
                  {blocks.map((block) => (
                    <Tr key={block.id}>
                      <Td className="font-medium text-foreground">
                        {DAY_LABELS[block.dayOfWeek]}
                      </Td>
                      <Td>{block.startTime}</Td>
                      <Td>{block.endTime}</Td>
                      {canManage && (
                        <Td>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDelete(block.id)}
                            disabled={deleteBlock.isPending}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Excluir
                          </Button>
                        </Td>
                      )}
                    </Tr>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
