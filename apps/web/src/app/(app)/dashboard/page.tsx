'use client';

import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { EmptyState, Loading } from '@/components/ui/states';
import { useAuth } from '@/lib/auth-context';
import {
  useArrivals30Days,
  useArrivalsMonthly,
  useDashboardSummary,
} from '@/lib/queries/dashboard';

const MONTH_LABELS = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

const QUICK_ACCESS = [
  { label: 'Chegada', href: '/recepcao/chegada', enabled: true },
  { label: 'Pacientes', href: '/pacientes', enabled: true },
  { label: 'Profissionais', href: '#', enabled: false },
  { label: 'Usuários', href: '#', enabled: false },
  { label: 'Hospitais', href: '#', enabled: false },
  { label: 'Grade', href: '#', enabled: false },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: summary, isLoading: loadingSummary } = useDashboardSummary();
  const { data: arrivals30d, isLoading: loading30d } = useArrivals30Days();
  const { data: arrivalsMonthly, isLoading: loadingMonthly } =
    useArrivalsMonthly();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Painel Principal</h1>
        <p className="mt-1 text-foreground">
          Bem-vindo(a), {user?.name ?? '...'}
        </p>
        <p className="text-sm text-foreground-muted">
          Este é o painel de controle da unidade em tempo real.
        </p>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-foreground-muted">
          Acesso Rápido
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK_ACCESS.map((item) =>
            item.enabled ? (
              <Link key={item.label} href={item.href}>
                <Card className="cursor-pointer transition-shadow hover:shadow-md">
                  <CardBody className="text-center">
                    <p className="text-sm font-medium text-foreground">
                      {item.label}
                    </p>
                  </CardBody>
                </Card>
              </Link>
            ) : (
              <Card key={item.label} className="opacity-50">
                <CardBody className="text-center">
                  <p className="text-sm font-medium text-foreground-muted">
                    {item.label}
                  </p>
                  <p className="text-xs text-foreground-muted">Em breve</p>
                </CardBody>
              </Card>
            ),
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <IndicatorCard
          label="Total de Pacientes"
          value={summary?.totalPatients}
          loading={loadingSummary}
        />
        <IndicatorCard
          label="Profissionais Ativos"
          value={summary?.activeProfessionals}
          loading={loadingSummary}
        />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-foreground-muted">
          Fluxo de Atendimento
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FlowCard
            label="Recepção"
            value={summary?.flow.reception}
            loading={loadingSummary}
            href="/recepcao"
          />
          <FlowCard
            label="Triagem"
            value={summary?.flow.triage}
            loading={loadingSummary}
            href="/triagem"
          />
          <FlowCard
            label="Consultório"
            value={summary?.flow.attendance}
            loading={loadingSummary}
            href="/atendimento"
          />
          <FlowCard
            label="Observação"
            value={summary?.flow.observation}
            loading={loadingSummary}
            href="/alas/observacao"
          />
        </div>
      </div>

      <Card>
        <CardHeader title="Chegadas na Unidade (Últimos 30 dias)" />
        <CardBody>
          {loading30d && <Loading />}
          {!loading30d &&
            (!arrivals30d || arrivals30d.every((d) => d.count === 0)) && (
              <EmptyState title="Nenhuma chegada registrada nos últimos 30 dias" />
            )}
          {!loading30d &&
            arrivals30d &&
            arrivals30d.some((d) => d.count > 0) && (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={arrivals30d}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                    />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(v: string) => v.slice(8, 10)}
                      fontSize={12}
                    />
                    <YAxis allowDecimals={false} fontSize={12} />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      fill="var(--color-primary)"
                      radius={4}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={`Total de Chegadas (${new Date().getFullYear()})`} />
        <CardBody>
          {loadingMonthly && <Loading />}
          {!loadingMonthly &&
            (!arrivalsMonthly ||
              arrivalsMonthly.every((m) => m.count === 0)) && (
              <EmptyState title="Nenhuma chegada registrada neste ano" />
            )}
          {!loadingMonthly &&
            arrivalsMonthly &&
            arrivalsMonthly.some((m) => m.count > 0) && (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={arrivalsMonthly.map((m) => ({
                      label: MONTH_LABELS[m.month - 1],
                      count: m.count,
                    }))}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                    />
                    <XAxis dataKey="label" fontSize={12} />
                    <YAxis allowDecimals={false} fontSize={12} />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      fill="var(--color-observation)"
                      radius={4}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
        </CardBody>
      </Card>
    </div>
  );
}

function IndicatorCard({
  label,
  value,
  loading,
}: {
  label: string;
  value?: number;
  loading: boolean;
}) {
  return (
    <Card>
      <CardBody>
        <p className="text-sm text-foreground-muted">{label}</p>
        <p className="mt-1 text-3xl font-bold text-foreground">
          {loading ? '—' : (value ?? 0)}
        </p>
      </CardBody>
    </Card>
  );
}

function FlowCard({
  label,
  value,
  loading,
  href,
}: {
  label: string;
  value?: number;
  loading: boolean;
  href: string;
}) {
  return (
    <Link href={href}>
      <Card className="cursor-pointer transition-shadow hover:shadow-md">
        <CardBody>
          <p className="text-sm text-foreground-muted">{label}</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {loading ? '—' : (value ?? 0)}
          </p>
          <p className="text-xs text-foreground-muted">aguardando</p>
        </CardBody>
      </Card>
    </Link>
  );
}
