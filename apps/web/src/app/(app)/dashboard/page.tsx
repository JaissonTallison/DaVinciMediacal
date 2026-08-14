'use client';

import Link from 'next/link';
import {
  UserPlus,
  Users,
  Stethoscope,
  UserCog,
  Building2,
  CalendarDays,
  Users2,
  Clock,
  FileText,
  HeartPulse,
  ShoppingBag,
  TrendingUp,
  BarChart3,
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
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { EmptyState, StatSkeleton } from '@/components/ui/states';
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

const QUICK_ACCESS: {
  label: string;
  href: string;
  enabled: boolean;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}[] = [
  {
    label: 'Chegada',
    href: '/recepcao/chegada',
    enabled: true,
    icon: UserPlus,
    iconBg: 'bg-warning-soft',
    iconColor: 'text-warning',
  },
  {
    label: 'Pacientes',
    href: '/pacientes',
    enabled: true,
    icon: Users,
    iconBg: 'bg-primary-soft',
    iconColor: 'text-primary',
  },
  {
    label: 'Profissionais',
    href: '#',
    enabled: false,
    icon: Stethoscope,
    iconBg: 'bg-success-soft',
    iconColor: 'text-success',
  },
  {
    label: 'Usuários',
    href: '#',
    enabled: false,
    icon: UserCog,
    iconBg: 'bg-danger-soft',
    iconColor: 'text-danger',
  },
  {
    label: 'Hospitais',
    href: '#',
    enabled: false,
    icon: Building2,
    iconBg: 'bg-observation-soft',
    iconColor: 'text-observation',
  },
  {
    label: 'Grade',
    href: '#',
    enabled: false,
    icon: CalendarDays,
    iconBg: 'bg-accent-soft',
    iconColor: 'text-accent',
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: summary, isLoading: loadingSummary } = useDashboardSummary();
  const { data: arrivals30d, isLoading: loading30d } = useArrivals30Days();
  const { data: arrivalsMonthly, isLoading: loadingMonthly } =
    useArrivalsMonthly();

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <aside className="lg:w-56 lg:shrink-0">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-foreground-muted">
          Acesso Rápido
        </h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-1">
          {QUICK_ACCESS.map((item) => {
            const Icon = item.icon;
            const content = (
              <Card
                interactive={item.enabled}
                className={item.enabled ? 'cursor-pointer' : 'opacity-60'}
              >
                <CardBody className="flex flex-col items-center gap-2 p-3 text-center lg:flex-row lg:text-left">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
                  >
                    <Icon className={`h-5 w-5 ${item.iconColor}`} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-foreground">
                      {item.label}
                    </span>
                    {!item.enabled && (
                      <span className="block text-xs text-foreground-muted">
                        Em breve
                      </span>
                    )}
                  </span>
                </CardBody>
              </Card>
            );
            return item.enabled ? (
              <Link key={item.label} href={item.href}>
                {content}
              </Link>
            ) : (
              <div key={item.label}>{content}</div>
            );
          })}
        </div>
      </aside>

      <div className="flex flex-1 flex-col gap-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-foreground">
            Bem-vindo(a), {user?.name ?? '...'}
          </h1>
          <p className="text-sm text-foreground-muted">
            Este é o painel de controle da unidade em tempo real.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <IndicatorCard
            label="Total de Pacientes"
            value={summary?.totalPatients}
            loading={loadingSummary}
            icon={Users2}
          />
          <IndicatorCard
            label="Profissionais Ativos"
            value={summary?.activeProfessionals}
            loading={loadingSummary}
            icon={Stethoscope}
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
              suffix="pacientes aguardando"
              icon={Clock}
              iconColor="text-warning"
            />
            <FlowCard
              label="Triagem"
              value={summary?.flow.triage}
              loading={loadingSummary}
              href="/triagem"
              suffix="pacientes aguardando"
              icon={FileText}
              iconColor="text-primary"
            />
            <FlowCard
              label="Consultório"
              value={summary?.flow.attendance}
              loading={loadingSummary}
              href="/atendimento"
              suffix="pacientes aguardando"
              icon={HeartPulse}
              iconColor="text-success"
            />
            <FlowCard
              label="Observação"
              value={summary?.flow.observation}
              loading={loadingSummary}
              href="/alas/observacao"
              suffix="pacientes retidos"
              icon={ShoppingBag}
              iconColor="text-observation"
            />
          </div>
        </div>

        <Card>
          <CardHeader title="Chegadas na Unidade (Últimos 30 dias)" />
          <CardBody>
            {loading30d && (
              <div className="flex h-64 items-end gap-2 px-2">
                {Array.from({ length: 30 }).map((_, i) => (
                  <span
                    key={i}
                    className="flex-1 animate-pulse rounded-t bg-border/70"
                    style={{ height: `${20 + ((i * 37) % 60)}%` }}
                  />
                ))}
              </div>
            )}
            {!loading30d &&
              (!arrivals30d || arrivals30d.every((d) => d.count === 0)) && (
                <EmptyState
                  icon={TrendingUp}
                  title="Nenhuma chegada registrada nos últimos 30 dias"
                />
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
          <CardHeader
            title={`Total de Chegadas (${new Date().getFullYear()})`}
          />
          <CardBody>
            {loadingMonthly && (
              <div className="flex h-64 items-end gap-3 px-2">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="flex-1 animate-pulse rounded-t bg-border/70"
                    style={{ height: `${25 + ((i * 43) % 55)}%` }}
                  />
                ))}
              </div>
            )}
            {!loadingMonthly &&
              (!arrivalsMonthly ||
                arrivalsMonthly.every((m) => m.count === 0)) && (
                <EmptyState
                  icon={BarChart3}
                  title="Nenhuma chegada registrada neste ano"
                />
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
                        fill="var(--color-navy)"
                        radius={4}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function IndicatorCard({
  label,
  value,
  loading,
  icon: Icon,
}: {
  label: string;
  value?: number;
  loading: boolean;
  icon: LucideIcon;
}) {
  return (
    <Card>
      <CardBody className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-foreground-muted">
            {label}
          </p>
          {loading ? (
            <div className="mt-2">
              <StatSkeleton />
            </div>
          ) : (
            <p className="mt-1 font-serif text-3xl font-semibold tabular-nums text-foreground">
              {value ?? 0}
            </p>
          )}
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft">
          <Icon className="h-4 w-4 text-primary" />
        </span>
      </CardBody>
    </Card>
  );
}

function FlowCard({
  label,
  value,
  loading,
  href,
  suffix,
  icon: Icon,
  iconColor,
}: {
  label: string;
  value?: number;
  loading: boolean;
  href: string;
  suffix: string;
  icon: LucideIcon;
  iconColor: string;
}) {
  return (
    <Link href={href}>
      <Card interactive className="cursor-pointer">
        <CardBody>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-foreground-muted">
              {label}
            </p>
            <Icon className={`h-4 w-4 ${iconColor}`} />
          </div>
          {loading ? (
            <div className="mt-2">
              <StatSkeleton />
            </div>
          ) : (
            <p className="mt-1 font-serif text-2xl font-semibold tabular-nums text-foreground">
              {value ?? 0}
            </p>
          )}
          <p className="text-xs text-foreground-muted">{suffix}</p>
        </CardBody>
      </Card>
    </Link>
  );
}
