'use client';

import { useState } from 'react';
import { ClipboardEdit, LogOut } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/field';
import { Table, TableBody, TableHead, Th, Td, Tr } from '@/components/ui/table';
import { RiskBadge, riskAccentClass } from '@/components/ui/badge';
import {
  EmptyState,
  ErrorMessage,
  TableSkeleton,
} from '@/components/ui/states';
import { BedDouble } from 'lucide-react';
import { calculateAge, formatDateTime } from '@/lib/format';
import {
  useAddObservationNote,
  useDischargeObservation,
  useObservationList,
} from '@/lib/queries/observation';
import type { EncounterDetail } from '@/lib/types';

export default function ObservacaoPage() {
  const { data, isLoading, isError } = useObservationList();
  const [selected, setSelected] = useState<EncounterDetail | null>(null);
  const discharge = useDischargeObservation();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-serif text-2xl font-semibold text-foreground">
        Pacientes em Observação
      </h1>

      <Card>
        {isLoading && <TableSkeleton columns={5} />}
        {isError && (
          <ErrorMessage message="Não foi possível carregar a lista." />
        )}
        {!isLoading && !isError && (!data || data.length === 0) && (
          <EmptyState
            icon={BedDouble}
            title="Nenhum paciente em observação no momento"
          />
        )}
        {!isLoading && !isError && data && data.length > 0 && (
          <Table>
            <TableHead>
              <Th>Risco</Th>
              <Th>Paciente</Th>
              <Th>Idade</Th>
              <Th>Início da Observação</Th>
              <Th>Ações</Th>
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
                  <Td className="font-medium text-foreground">
                    {encounter.patient.name}
                  </Td>
                  <Td>{calculateAge(encounter.patient.birthDate)} anos</Td>
                  <Td>
                    {encounter.observation
                      ? formatDateTime(encounter.observation.startedAt)
                      : '—'}
                  </Td>
                  <Td>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="navy"
                        onClick={() => setSelected(encounter)}
                      >
                        <ClipboardEdit className="h-3.5 w-3.5" />
                        Anotar / Ver
                      </Button>
                      <Button
                        size="sm"
                        variant="success"
                        disabled={discharge.isPending}
                        onClick={() => discharge.mutate(encounter.id)}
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
      </Card>

      <NotesModal encounter={selected} onClose={() => setSelected(null)} />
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
                  <p className="mt-1 text-xs text-foreground-muted">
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
              addNote.mutate(content, { onSuccess: () => setContent('') });
            }}
          >
            {addNote.isPending ? 'Salvando...' : 'Adicionar anotação'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
