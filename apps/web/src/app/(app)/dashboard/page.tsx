'use client';

import { Fragment, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BedDouble,
  ChevronDown,
  CircleCheck,
  ClipboardCheck,
  Clock,
  Eye,
  Inbox,
  Stethoscope,
  TrendingUp,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { StatTile } from '@/components/ui/stat-tile';
import { RiskBadge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmptyState, Loading } from '@/components/ui/states';
import { useAuth } from '@/lib/auth-context';
import { formatElapsed, OUTCOME_LABELS, STATUS_LABELS } from '@/lib/format';
import {
  useArrivals30Days,
  useArrivalsMonthly,
  useDashboardSummary,
  useRecentActivity,
} from '@/lib/queries/dashboard';
import { useReceptionQueue } from '@/lib/queries/reception';
import { useTriageQueue } from '@/lib/queries/triage';
import { useAttendanceQueue } from '@/lib/queries/attendance';
import { useReportsSummary } from '@/lib/queries/reports';
import type { EncounterStatus, EncounterSummary, RiskLevel } from '@/lib/types';

const MONTH_LABELS = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

const HIGH_RISK: RiskLevel[] = ['VERMELHO', 'LARANJA'];
const LONG_WAIT_MINUTES = 30;

const STATUS_ICON: Record<
  EncounterStatus,
  { icon: LucideIcon; text: string; bg: string }
> = {
  RECEPCAO: { icon: Inbox, text: 'text-foreground-muted', bg: 'bg-surface-sunken' },
  AGUARDANDO_TRIAGEM: { icon: Clock, text: 'text-warning', bg: 'bg-warning-soft' },
  EM_TRIAGEM: { icon: ClipboardCheck, text: 'text-primary', bg: 'bg-primary-soft' },
  AGUARDANDO_ATENDIMENTO: { icon: Clock, text: 'text-warning', bg: 'bg-warning-soft' },
  EM_ATENDIMENTO: { icon: Stethoscope, text: 'text-primary', bg: 'bg-primary-soft' },
  EM_OBSERVACAO: { icon: Eye, text: 'text-observation', bg: 'bg-observation-soft' },
  AGUARDANDO_INTERNACAO: {
    icon: BedDouble,
    text: 'text-observation',
    bg: 'bg-observation-soft',
  },
  FINALIZADO: { icon: CircleCheck, text: 'text-success', bg: 'bg-success-soft' },
};

interface Alert {
  encounter: EncounterSummary;
  reason: 'risco' | 'espera';
  href: string;
}

function minutesSince(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: summary, isLoading: loadingSummary } = useDashboardSummary();
  const { data: arrivals30d, isLoading: loading30d } = useArrivals30Days();
  const { data: arrivalsMonthly, isLoading: loadingMonthly } = useArrivalsMonthly();
  const { data: activity, isLoading: loadingActivity } = useRecentActivity();
  const { data: reportsSummary, isLoading: loadingReports } = useReportsSummary();

  const { data: receptionQueue } = useReceptionQueue();
  const { data: triageQueue } = useTriageQueue();
  const { data: attendanceQueue } = useAttendanceQueue();

  const arrivalsToday = arrivals30d?.at(-1)?.count;
  const inFlowNow = summary
    ? summary.flow.reception +
      summary.flow.triage +
      summary.flow.attendance +
      summary.flow.observation
    : undefined;

  const alerts = useMemo<Alert[]>(() => {
    const seen = new Set<string>();
    const result: Alert[] = [];

    const push = (
      list: EncounterSummary[] | undefined,
      href: string,
      allowRisk: boolean,
    ) => {
      for (const e of list ?? []) {
        if (seen.has(e.id)) continue;
        const risky = allowRisk && e.riskLevel && HIGH_RISK.includes(e.riskLevel);
        const longWaiting = minutesSince(e.waitingSince) >= LONG_WAIT_MINUTES;
        if (risky || longWaiting) {
          result.push({ encounter: e, reason: risky ? 'risco' : 'espera', href });
          seen.add(e.id);
        }
      }
    };

    push(triageQueue, '/triagem', true);
    push(attendanceQueue, '/atendimento', true);
    push(receptionQueue, '/recepcao', false);

    return result
      .sort((a, b) => {
        if (a.reason !== b.reason) return a.reason === 'risco' ? -1 : 1;
        return (
          minutesSince(b.encounter.waitingSince) -
          minutesSince(a.encounter.waitingSince)
        );
      })
      .slice(0, 5);
  }, [receptionQueue, triageQueue, attendanceQueue]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Painel de Controle"
        title={`Bem-vindo(a), ${user?.name ?? '...'}`}
        description="Visão em tempo real do fluxo assistencial da unidade."
        action={
          <Link href="/recepcao/chegada">
            <Button>
              <UserPlus className="h-4 w-4" />
              Registrar Chegada
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Total de Pacientes"
          value={summary?.totalPatients}
          loading={loadingSummary}
          icon={Users}
          tone="primary"
        />
        <StatTile
          label="Em Fluxo Agora"
          value={inFlowNow}
          loading={loadingSummary}
          icon={Stethoscope}
          tone="warning"
          suffix="pacientes em atendimento ativo"
        />
        <StatTile
          label="Profissionais Ativos"
          value={summary?.activeProfessionals}
          loading={loadingSummary}
          icon={BedDouble}
          tone="success"
        />
        <StatTile
          label="Chegadas Hoje"
          value={arrivalsToday}
          loading={loading30d}
          icon={TrendingUp}
          tone="navy"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <FlowPipeline summary={summary} loading={loadingSummary} />

          <Card>
            <Tabs defaultValue="30d">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
                <p className="text-[15px] font-semibold text-foreground">
                  Chegadas na Unidade
                </p>
                <TabsList>
                  <TabsTrigger value="30d">30 dias</TabsTrigger>
                  <TabsTrigger value="year">{new Date().getFullYear()}</TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="30d">
                <CardBody>
                  <ArrivalsChart
                    loading={loading30d}
                    empty={!arrivals30d || arrivals30d.every((d) => d.count === 0)}
                    data={arrivals30d?.map((d) => ({
                      label: d.date.slice(8, 10),
                      count: d.count,
                    }))}
                  />
                </CardBody>
              </TabsContent>
              <TabsContent value="year">
                <CardBody>
                  <ArrivalsChart
                    loading={loadingMonthly}
                    empty={
                      !arrivalsMonthly || arrivalsMonthly.every((m) => m.count === 0)
                    }
                    data={arrivalsMonthly?.map((m) => ({
                      label: MONTH_LABELS[m.month - 1],
                      count: m.count,
                    }))}
                  />
                </CardBody>
              </TabsContent>
            </Tabs>
          </Card>

          <Card className="flex flex-1 flex-col">
            <CardHeader
              title="Resumo do Dia"
              description="Classificação de risco e desfechos de hoje"
            />
            {loadingReports ? (
              <Loading />
            ) : (
              <CardBody className="grid flex-1 grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <p className="mb-3 text-[12.5px] font-semibold uppercase tracking-wider text-foreground-subtle">
                    Classificação de Risco
                  </p>
                  {!reportsSummary ||
                  Object.keys(reportsSummary.riskClassificationToday).length === 0 ? (
                    <p className="text-[13.5px] text-foreground-muted">
                      Nenhuma triagem registrada hoje.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2.5">
                      {Object.entries(reportsSummary.riskClassificationToday).map(
                        ([risk, count]) => (
                          <li key={risk} className="flex items-center justify-between">
                            <RiskBadge level={risk as RiskLevel} />
                            <span className="text-[14px] font-semibold tabular-nums text-foreground">
                              {count}
                            </span>
                          </li>
                        ),
                      )}
                    </ul>
                  )}
                </div>
                <div>
                  <p className="mb-3 text-[12.5px] font-semibold uppercase tracking-wider text-foreground-subtle">
                    Desfechos de Atendimento
                  </p>
                  {!reportsSummary ||
                  Object.keys(reportsSummary.outcomesToday).length === 0 ? (
                    <p className="text-[13.5px] text-foreground-muted">
                      Nenhum atendimento finalizado hoje.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2.5">
                      {Object.entries(reportsSummary.outcomesToday).map(
                        ([outcome, count]) => (
                          <li
                            key={outcome}
                            className="flex items-center justify-between rounded-lg bg-surface-sunken px-3 py-2"
                          >
                            <span className="text-[13.5px] text-foreground">
                              {OUTCOME_LABELS[outcome] ?? outcome}
                            </span>
                            <span className="text-[14px] font-semibold tabular-nums text-foreground">
                              {count}
                            </span>
                          </li>
                        ),
                      )}
                    </ul>
                  )}
                </div>
              </CardBody>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader title="Atenção Necessária" />
            <CardBody className="p-0">
              {alerts.length === 0 ? (
                <EmptyState
                  icon={ClipboardCheck}
                  title="Nenhum alerta no momento"
                  description="Risco alto ou espera acima de 30 min aparecem aqui."
                />
              ) : (
                <ul className="divide-y divide-border">
                  {alerts.map(({ encounter, reason, href }) => (
                    <li key={encounter.id}>
                      <Link
                        href={href}
                        className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface-sunken"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[14.5px] font-medium text-foreground">
                            {encounter.patient.name}
                          </p>
                          <p className="text-[13px] text-foreground-muted">
                            {reason === 'risco'
                              ? 'Risco elevado aguardando'
                              : `Aguardando há ${formatElapsed(encounter.waitingSince)}`}
                          </p>
                        </div>
                        {encounter.riskLevel ? (
                          <RiskBadge level={encounter.riskLevel} className="shrink-0" />
                        ) : (
                          <span className="shrink-0 text-[13px] font-semibold text-warning">
                            {formatElapsed(encounter.waitingSince)}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card className="flex flex-1 flex-col">
            <CardHeader title="Atividade Recente" />
            <CardBody className="flex-1 p-4">
              {loadingActivity && <Loading />}
              {!loadingActivity && (!activity || activity.length === 0) && (
                <EmptyState icon={Inbox} title="Nenhuma atividade registrada" />
              )}
              {!loadingActivity && activity && activity.length > 0 && (
                <ul className="flex flex-col gap-2.5">
                  {activity.map((entry) => {
                    const status = entry.status as EncounterStatus;
                    const { icon: StatusIcon, text, bg } =
                      STATUS_ICON[status] ?? STATUS_ICON.RECEPCAO;
                    return (
                      <li
                        key={entry.id}
                        className="flex items-center gap-3 rounded-lg border border-border bg-surface-sunken/40 px-3.5 py-3"
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${bg} ${text}`}
                        >
                          <StatusIcon className="h-4.5 w-4.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-[14px] font-medium text-foreground">
                              {entry.patientName}
                            </p>
                            <span className="shrink-0 text-[12px] text-foreground-subtle">
                              {formatElapsed(entry.changedAt)}
                            </span>
                          </div>
                          <p className={`mt-0.5 truncate text-[12.5px] font-medium ${text}`}>
                            {STATUS_LABELS[status] ?? status}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ArrivalsChart({
  loading,
  empty,
  data,
}: {
  loading: boolean;
  empty: boolean;
  data?: { label: string; count: number }[];
}) {
  if (loading) {
    return (
      <div className="flex h-56 items-end gap-2 px-2">
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="flex-1 animate-pulse rounded-t bg-surface-sunken"
            style={{ height: `${20 + ((i * 37) % 60)}%` }}
          />
        ))}
      </div>
    );
  }

  if (empty || !data) {
    return (
      <EmptyState icon={BarChart3} title="Nenhuma chegada registrada no período" />
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="label"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            stroke="var(--foreground-muted)"
          />
          <YAxis
            allowDecimals={false}
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={28}
            stroke="var(--foreground-muted)"
          />
          <Tooltip
            cursor={{ fill: 'var(--surface-sunken)' }}
            contentStyle={{
              borderRadius: 8,
              border: '1px solid var(--border)',
              fontSize: 12,
              boxShadow: 'var(--shadow-popover)',
            }}
          />
          <Bar dataKey="count" fill="var(--color-primary)" radius={[3, 3, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface DashboardSummaryLike {
  flow: { reception: number; triage: number; attendance: number; observation: number };
}

function FlowPipeline({
  summary,
  loading,
}: {
  summary?: DashboardSummaryLike;
  loading: boolean;
}) {
  const stages: {
    label: string;
    value?: number;
    href: string;
    icon: LucideIcon;
    tone: string;
  }[] = [
    { label: 'Recepção', value: summary?.flow.reception, href: '/recepcao', icon: Inbox, tone: 'text-warning bg-warning-soft' },
    { label: 'Triagem', value: summary?.flow.triage, href: '/triagem', icon: ClipboardCheck, tone: 'text-primary bg-primary-soft' },
    { label: 'Atendimento', value: summary?.flow.attendance, href: '/atendimento', icon: Stethoscope, tone: 'text-success bg-success-soft' },
    { label: 'Observação', value: summary?.flow.observation, href: '/alas/observacao', icon: BedDouble, tone: 'text-observation bg-observation-soft' },
  ];

  return (
    <Card>
      <CardHeader
        title="Fluxo Assistencial"
        description="Pacientes aguardando em cada etapa, agora"
      />
      <CardBody className="@container">
        <div className="grid grid-cols-1 gap-1.5 @sm:grid-cols-2 @sm:gap-2 @3xl:grid-cols-4 @3xl:gap-0">
          {stages.map((stage, i) => (
            <Fragment key={stage.label}>
              <div className="flex items-stretch">
                <Link
                  href={stage.href}
                  className="flex flex-1 items-center gap-2.5 rounded-lg px-2.5 py-3 transition-colors hover:bg-surface-sunken @sm:gap-3 @sm:px-3 @3xl:py-3.5"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg @sm:h-10 @sm:w-10 @3xl:h-11 @3xl:w-11 ${stage.tone}`}
                  >
                    <stage.icon className="h-4 w-4 @sm:h-4.5 @sm:w-4.5 @3xl:h-5 @3xl:w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-semibold uppercase tracking-wider text-foreground-subtle @sm:text-[12.5px]">
                      {stage.label}
                    </p>
                    {loading ? (
                      <div className="mt-1 h-6 w-8 animate-pulse rounded bg-surface-sunken @3xl:h-7" />
                    ) : (
                      <p className="text-lg font-semibold leading-tight tabular-nums text-foreground @sm:text-xl @3xl:text-2xl">
                        {stage.value ?? 0}
                      </p>
                    )}
                  </div>
                </Link>
                {i < stages.length - 1 && (
                  <div className="hidden items-center px-1 text-foreground-subtle @3xl:flex">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </div>
              {i < stages.length - 1 && (
                <div className="flex justify-center py-0.5 text-foreground-subtle/50 @sm:hidden">
                  <ChevronDown className="h-3.5 w-3.5" />
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
