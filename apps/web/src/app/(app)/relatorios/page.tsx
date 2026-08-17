'use client';

import { Users2, ClipboardList, CircleCheck, Clock } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { StatTile } from '@/components/ui/stat-tile';
import { ErrorMessage, Loading } from '@/components/ui/states';
import { OUTCOME_LABELS, RISK_LABELS } from '@/lib/format';
import { useReportsSummary } from '@/lib/queries/reports';

export default function RelatoriosPage() {
  const { data, isLoading, isError } = useReportsSummary();
  const today = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Gestão"
        title="Relatórios Gerenciais"
        description={`Indicadores operacionais de hoje, ${today}.`}
      />

      {isLoading && <Loading />}
      {isError && (
        <ErrorMessage message="Não foi possível carregar os relatórios." />
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile
              label="Pacientes na Fila (Agora)"
              value={data.currentQueueCount}
              icon={Users2}
              tone="primary"
            />
            <StatTile
              label="Atendimentos Iniciados"
              value={data.attendancesStartedToday}
              icon={ClipboardList}
              tone="warning"
            />
            <StatTile
              label="Atendimentos Finalizados"
              value={data.attendancesFinishedToday}
              icon={CircleCheck}
              tone="success"
            />
            <StatTile
              label="Tempo Médio Triagem"
              value={
                data.avgTriageMinutes !== null
                  ? `${data.avgTriageMinutes} min`
                  : 'N/A'
              }
              icon={Clock}
              tone="observation"
            />
          </div>

          <Card>
            <CardHeader title="Classificação de Risco (Hoje)" />
            <CardBody>
              {Object.keys(data.riskClassificationToday).length === 0 ? (
                <p className="text-sm text-foreground-muted">
                  Nenhuma classificação registrada hoje.
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {Object.entries(data.riskClassificationToday).map(
                    ([risk, count]) => (
                      <li
                        key={risk}
                        className="flex items-center justify-between rounded-lg bg-surface-sunken px-4 py-2 text-sm"
                      >
                        <span>{RISK_LABELS[risk] ?? risk}</span>
                        <span className="font-semibold text-foreground">
                          {count}
                        </span>
                      </li>
                    ),
                  )}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Desfechos de Atendimento (Hoje)" />
            <CardBody>
              {Object.keys(data.outcomesToday).length === 0 ? (
                <p className="text-sm text-foreground-muted">
                  Nenhum atendimento finalizado hoje.
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {Object.entries(data.outcomesToday).map(
                    ([outcome, count]) => (
                      <li
                        key={outcome}
                        className="flex items-center justify-between rounded-lg bg-surface-sunken px-4 py-2 text-sm"
                      >
                        <span>{OUTCOME_LABELS[outcome] ?? outcome}</span>
                        <span className="font-semibold text-foreground">
                          {count}
                        </span>
                      </li>
                    ),
                  )}
                </ul>
              )}
            </CardBody>
          </Card>
        </>
      )}
    </div>
  );
}
