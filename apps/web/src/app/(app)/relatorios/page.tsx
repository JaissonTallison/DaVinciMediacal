'use client';

import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { ErrorMessage, Loading } from '@/components/ui/states';
import { RISK_LABELS } from '@/lib/format';
import { useReportsSummary } from '@/lib/queries/reports';

const OUTCOME_LABELS: Record<string, string> = {
  ALTA: 'Alta',
  OBSERVACAO: 'Encaminhado para Observação',
  INTERNACAO: 'Encaminhado para Internação',
};

export default function RelatoriosPage() {
  const { data, isLoading, isError } = useReportsSummary();
  const today = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-foreground">
        Relatórios Gerenciais (Hoje: {today})
      </h1>

      {isLoading && <Loading />}
      {isError && (
        <ErrorMessage message="Não foi possível carregar os relatórios." />
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <IndicatorCard
              label="Pacientes na Fila (Agora)"
              value={data.currentQueueCount}
            />
            <IndicatorCard
              label="Atendimentos Iniciados"
              value={data.attendancesStartedToday}
            />
            <IndicatorCard
              label="Atendimentos Finalizados"
              value={data.attendancesFinishedToday}
            />
            <IndicatorCard
              label="Tempo Médio Triagem"
              value={
                data.avgTriageMinutes !== null
                  ? `${data.avgTriageMinutes} min`
                  : 'N/A'
              }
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
                        className="flex items-center justify-between rounded-lg bg-background px-4 py-2 text-sm"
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
                        className="flex items-center justify-between rounded-lg bg-background px-4 py-2 text-sm"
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

function IndicatorCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <Card>
      <CardBody>
        <p className="text-sm text-foreground-muted">{label}</p>
        <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
      </CardBody>
    </Card>
  );
}
