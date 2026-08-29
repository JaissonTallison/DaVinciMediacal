'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { FileText, StickyNote, CircleCheck, Printer } from 'lucide-react';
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
import { ClipboardList } from 'lucide-react';
import { ApiError } from '@/lib/api-client';
import { calculateAge, formatDate, formatDateTime, formatTime } from '@/lib/format';
import {
  useAddInternmentNote,
  useInternmentList,
  useResolveInternmentPendency,
} from '@/lib/queries/internment';
import type { EncounterDetail } from '@/lib/types';

export default function InternacaoPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useInternmentList(page);
  const [reportFor, setReportFor] = useState<EncounterDetail | null>(null);
  const [notesFor, setNotesFor] = useState<EncounterDetail | null>(null);
  const [resolveTarget, setResolveTarget] = useState<EncounterDetail | null>(
    null,
  );
  const resolve = useResolveInternmentPendency();

  const handleResolve = () => {
    if (!resolveTarget) return;
    resolve.mutate(resolveTarget.id, {
      onSuccess: () => {
        toast.success(
          `Pendência de internação resolvida para ${resolveTarget.patient.name}.`,
        );
        setResolveTarget(null);
      },
      onError: (err) => {
        toast.error(
          err instanceof ApiError
            ? err.message
            : 'Não foi possível resolver a pendência.',
        );
      },
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Alas · Internação"
        title="Fila de Espera para Internação"
        description="Solicitações de internação aguardando resolução."
      />

      <Card>
        {isLoading && <TableSkeleton columns={6} />}
        {isError && (
          <ErrorMessage message="Não foi possível carregar a fila." />
        )}
        {!isLoading && !isError && (!data || data.items.length === 0) && (
          <EmptyState
            icon={ClipboardList}
            title="Nenhuma solicitação de internação pendente"
          />
        )}
        {!isLoading && !isError && data && data.items.length > 0 && (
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
              {data.items.map((encounter) => {
                const request = encounter.internmentRequest;
                const resolved = request?.status === 'RESOLVIDO';
                return (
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
                    <Td>{request?.requestedWard ?? '—'}</Td>
                    <Td>
                      {request ? (
                        <>
                          <span className="font-medium text-foreground">
                            {formatTime(request.requestedAt)}
                          </span>{' '}
                          <span className="text-foreground-subtle">
                            ({formatDate(request.requestedAt)})
                          </span>
                        </>
                      ) : (
                        '—'
                      )}
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="primary"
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
                          onClick={() => setResolveTarget(encounter)}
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

      <ReportModal encounter={reportFor} onClose={() => setReportFor(null)} />
      <NotesModal encounter={notesFor} onClose={() => setNotesFor(null)} />

      <ConfirmDialog
        open={!!resolveTarget}
        onOpenChange={(open) => !open && setResolveTarget(null)}
        title="Confirmar resolução da pendência"
        description={
          resolveTarget
            ? `Confirma a resolução da pendência de internação de ${resolveTarget.patient.name} na ala ${resolveTarget.internmentRequest?.requestedWard ?? '—'}?`
            : undefined
        }
        confirmLabel="Confirmar Resolução"
        variant="warning"
        loading={resolve.isPending}
        onConfirm={handleResolve}
      />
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
      icon={FileText}
      description={
        encounter?.internmentRequest
          ? `Ala solicitada: ${encounter.internmentRequest.requestedWard}`
          : undefined
      }
      footer={
        encounter?.internmentRequest?.reportContent ? (
          <Button
            variant="secondary"
            onClick={() => window.open(`/imprimir/laudo/${encounter.id}`, '_blank')}
          >
            <Printer className="h-4 w-4" />
            Imprimir
          </Button>
        ) : undefined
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
      icon={StickyNote}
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
