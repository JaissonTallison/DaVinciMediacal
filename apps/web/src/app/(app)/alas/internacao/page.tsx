'use client';

import { useState } from 'react';
import { FileText, StickyNote, CircleCheck } from 'lucide-react';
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
import { ClipboardList } from 'lucide-react';
import { calculateAge, formatDateTime } from '@/lib/format';
import {
  useAddInternmentNote,
  useInternmentList,
  useResolveInternmentPendency,
} from '@/lib/queries/internment';
import type { EncounterDetail } from '@/lib/types';

export default function InternacaoPage() {
  const { data, isLoading, isError } = useInternmentList();
  const [reportFor, setReportFor] = useState<EncounterDetail | null>(null);
  const [notesFor, setNotesFor] = useState<EncounterDetail | null>(null);
  const resolve = useResolveInternmentPendency();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-serif text-2xl font-semibold text-foreground">
        Fila de Espera para Internação
      </h1>

      <Card>
        {isLoading && <TableSkeleton columns={6} />}
        {isError && (
          <ErrorMessage message="Não foi possível carregar a fila." />
        )}
        {!isLoading && !isError && (!data || data.length === 0) && (
          <EmptyState
            icon={ClipboardList}
            title="Nenhuma solicitação de internação pendente"
          />
        )}
        {!isLoading && !isError && data && data.length > 0 && (
          <Table>
            <TableHead>
              <Th>Risco</Th>
              <Th>Paciente</Th>
              <Th>Idade</Th>
              <Th>Ala Solicitada</Th>
              <Th>Data Solicitação</Th>
              <Th>Ações</Th>
            </TableHead>
            <TableBody>
              {data.map((encounter) => {
                const request = encounter.internmentRequest;
                const resolved = request?.status === 'RESOLVIDO';
                return (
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
                    <Td>{request?.requestedWard ?? '—'}</Td>
                    <Td>
                      {request ? formatDateTime(request.requestedAt) : '—'}
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="navy"
                          onClick={() => setReportFor(encounter)}
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Ver Laudo
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setNotesFor(encounter)}
                        >
                          <StickyNote className="h-3.5 w-3.5" />
                          Anotar
                        </Button>
                        <Button
                          size="sm"
                          variant="warning"
                          disabled={resolved || resolve.isPending}
                          onClick={() => resolve.mutate(encounter.id)}
                        >
                          <CircleCheck className="h-3.5 w-3.5" />
                          {resolved
                            ? 'Pendência Resolvida'
                            : 'Resolver Pendência'}
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      <ReportModal encounter={reportFor} onClose={() => setReportFor(null)} />
      <NotesModal encounter={notesFor} onClose={() => setNotesFor(null)} />
    </div>
  );
}

function ReportModal({
  encounter,
  onClose,
}: {
  encounter: EncounterDetail | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={!!encounter}
      onOpenChange={(open) => !open && onClose()}
      title={encounter ? `Laudo — ${encounter.patient.name}` : ''}
      description={
        encounter?.internmentRequest
          ? `Ala solicitada: ${encounter.internmentRequest.requestedWard}`
          : undefined
      }
    >
      <p className="whitespace-pre-wrap text-sm text-foreground">
        {encounter?.internmentRequest?.reportContent ||
          'Nenhum laudo registrado para esta solicitação.'}
      </p>
    </Modal>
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
  const addNote = useAddInternmentNote(encounter?.id ?? '');
  const notes = encounter?.internmentRequest?.notes ?? [];

  return (
    <Modal
      open={!!encounter}
      onOpenChange={(open) => !open && onClose()}
      title={encounter ? `Anotações — ${encounter.patient.name}` : ''}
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
