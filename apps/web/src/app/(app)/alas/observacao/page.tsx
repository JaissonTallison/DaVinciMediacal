'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ClipboardEdit, LogOut } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PageHeader } from '@/components/ui/page-header';
import { Textarea } from '@/components/ui/field';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { riskAccentClass, RiskPill } from '@/components/ui/badge';
import {
  EmptyState,
  ErrorMessage,
  TableSkeleton,
} from '@/components/ui/states';
import { BedDouble } from 'lucide-react';
import { ApiError } from '@/lib/api-client';
import {
  calculateAge,
  formatDate,
  formatDateTime,
  formatTime,
} from '@/lib/format';
import {
  useAddObservationNote,
  useDischargeObservation,
  useObservationList,
} from '@/lib/queries/observation';
import type { EncounterDetail } from '@/lib/types';

export default function ObservacaoPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useObservationList(page);
  const [selected, setSelected] = useState<EncounterDetail | null>(null);
  const [dischargeTarget, setDischargeTarget] = useState<EncounterDetail | null>(
    null,
  );
  const discharge = useDischargeObservation();

  const handleDischarge = () => {
    if (!dischargeTarget) return;
    discharge.mutate(dischargeTarget.id, {
      onSuccess: () => {
        toast.success(`Alta registrada para ${dischargeTarget.patient.name}.`);
        setDischargeTarget(null);
      },
      onError: (err) => {
        toast.error(
          err instanceof ApiError ? err.message : 'Não foi possível dar alta.',
        );
      },
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Alas · Observação (PS)"
        title="Pacientes em Observação"
        description="Pacientes retidos para observação clínica antes da alta."
      />

      <Card>
        {isLoading && <TableSkeleton columns={5} />}
        {isError && (
          <ErrorMessage message="Não foi possível carregar a lista." />
        )}
        {!isLoading && !isError && (!data || data.items.length === 0) && (
          <EmptyState
            icon={BedDouble}
            title="Nenhum paciente em observação no momento"
          />
        )}
        {!isLoading && !isError && data && data.items.length > 0 && (
          <Table>
            <TableHead>
              <Th>Risco</Th>
              <Th>Paciente</Th>
              <Th>Idade</Th>
              <Th>Início da Observação</Th>
              <Th>Ações</Th>
            </TableHead>
            <TableBody>
              {data.items.map((encounter) => (
                <Tr
                  key={encounter.id}
                  className={riskAccentClass(encounter.riskLevel)}
                >
                  <Td>
                    <RiskPill level={encounter.riskLevel} />
                  </Td>
                  <Td className="font-medium text-foreground">
                    {encounter.patient.name}
                  </Td>
                  <Td>{calculateAge(encounter.patient.birthDate)} anos</Td>
                  <Td>
                    {encounter.observation ? (
                      <>
                        <span className="font-medium text-foreground">
                          {formatTime(encounter.observation.startedAt)}
                        </span>{' '}
                        <span className="text-foreground-subtle">
                          ({formatDate(encounter.observation.startedAt)})
                        </span>
                      </>
                    ) : (
                      '—'
                    )}
                  </Td>
                  <Td>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => setSelected(encounter)}
                      >
                        <ClipboardEdit className="h-3.5 w-3.5" />
                        Anotar / Ver
                      </Button>
                      <Button
                        size="sm"
                        variant="success"
                        disabled={discharge.isPending}
                        onClick={() => setDischargeTarget(encounter)}
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Dar Alta
                      </Button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </TableBody>
          </Table>
        )}

        {data && data.total > 0 && (
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            totalPages={data.totalPages}
            onPageChange={setPage}
          />
        )}
      </Card>

      <NotesModal encounter={selected} onClose={() => setSelected(null)} />

      <ConfirmDialog
        open={!!dischargeTarget}
        onOpenChange={(open) => !open && setDischargeTarget(null)}
        title="Confirmar alta"
        description={
          dischargeTarget
            ? `Confirma a alta de ${dischargeTarget.patient.name}? O atendimento será encerrado e não poderá ser desfeito.`
            : undefined
        }
        confirmLabel="Confirmar Alta"
        variant="success"
        loading={discharge.isPending}
        onConfirm={handleDischarge}
      />
    </div>
  );
}

function NotesModal({
  encounter,
  onClose,
}: {
  encounter: EncounterDetail | null;
  onClose: () => void;
}) {
  const [content, setContent] = useState('');
  const addNote = useAddObservationNote(encounter?.id ?? '');

  const notes = encounter?.observation?.notes ?? [];

  return (
    <Modal
      open={!!encounter}
      onOpenChange={(open) => !open && onClose()}
      title={encounter ? `Observação — ${encounter.patient.name}` : ''}
      icon={ClipboardEdit}
    >
      <div className="flex flex-col gap-4">
        <div className="max-h-64 overflow-y-auto rounded-lg border border-border">
          {notes.length === 0 && (
            <p className="p-4 text-sm text-foreground-muted">
              Nenhuma anotação registrada ainda.
            </p>
          )}
          {notes.length > 0 && (
            <ul className="divide-y divide-border">
              {notes.map((note) => (
                <li key={note.id} className="p-3">
                  <p className="text-sm text-foreground">{note.content}</p>
                  <p className="mt-1 text-[13.5px] text-foreground-muted">
                    {note.authorName} · {formatDateTime(note.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Nova anotação..."
        />
        <div className="flex justify-end">
          <Button
            disabled={!content.trim() || addNote.isPending}
            onClick={() => {
              addNote.mutate(content, {
                onSuccess: () => {
                  setContent('');
                  toast.success('Anotação registrada.');
                },
                onError: (err) => {
                  toast.error(
                    err instanceof ApiError
                      ? err.message
                      : 'Não foi possível salvar a anotação.',
                  );
                },
              });
            }}
          >
            {addNote.isPending ? 'Salvando...' : 'Adicionar anotação'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
