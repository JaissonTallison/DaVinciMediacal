'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Building2,
  CalendarDays,
  ClipboardCheck,
  ClipboardPlus,
  Eye,
  Inbox,
  LayoutDashboard,
  Pill,
  Smile,
  Stethoscope,
  UserCog,
  UserPlus,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useAuth } from '@/lib/auth-context';
import { isRouteAllowed } from '@/lib/route-access';
import packageJson from '../../../package.json';

type Tone = 'primary' | 'warning' | 'accent' | 'success' | 'observation' | 'navy';

const toneClasses: Record<Tone, { icon: string; label: string; active: string }> = {
  primary: {
    icon: 'text-primary bg-primary-soft',
    label: 'text-primary',
    active: 'border-primary/30 bg-primary-soft',
  },
  warning: {
    icon: 'text-warning bg-warning-soft',
    label: 'text-warning',
    active: 'border-warning/30 bg-warning-soft',
  },
  accent: {
    icon: 'text-accent bg-accent-soft',
    label: 'text-accent',
    active: 'border-accent/30 bg-accent-soft',
  },
  success: {
    icon: 'text-success bg-success-soft',
    label: 'text-success',
    active: 'border-success/30 bg-success-soft',
  },
  observation: {
    icon: 'text-observation bg-observation-soft',
    label: 'text-observation',
    active: 'border-observation/30 bg-observation-soft',
  },
  navy: {
    icon: 'text-navy bg-navy-soft',
    label: 'text-navy',
    active: 'border-navy/25 bg-navy-soft',
  },
};

interface NavLeaf {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  label: string;
  tone: Tone;
  items: NavLeaf[];
}

interface NavTop extends NavLeaf {
  tone: Tone;
}

type NavEntry = NavTop | NavGroup;

function isGroup(entry: NavEntry): entry is NavGroup {
  return 'items' in entry;
}

const NAV: NavEntry[] = [
  { href: '/dashboard', label: 'Painel', icon: LayoutDashboard, tone: 'primary' },
  {
    label: 'Recepção',
    tone: 'warning',
    items: [
      { href: '/recepcao', label: 'Fila de Espera', icon: Inbox },
      { href: '/recepcao/chegada', label: 'Registrar Chegada', icon: UserPlus },
    ],
  },
  { href: '/triagem', label: 'Triagem', icon: ClipboardCheck, tone: 'accent' },
  { href: '/atendimento', label: 'Atendimento', icon: Stethoscope, tone: 'success' },
  { href: '/farmacia', label: 'Farmácia', icon: Pill, tone: 'success' },
  { href: '/odontologia', label: 'Odontologia', icon: Smile, tone: 'accent' },
  {
    label: 'Alas',
    tone: 'observation',
    items: [
      { href: '/alas/observacao', label: 'Observação (PS)', icon: Eye },
      { href: '/alas/internacao', label: 'Internação', icon: ClipboardPlus },
    ],
  },
  {
    label: 'Gestão',
    tone: 'navy',
    items: [
      { href: '/pacientes', label: 'Histórico de Pacientes', icon: Users },
      { href: '/gestao/profissionais', label: 'Profissionais', icon: UserRound },
      { href: '/gestao/usuarios', label: 'Usuários', icon: UserCog },
      { href: '/gestao/hospitais', label: 'Hospitais', icon: Building2 },
      { href: '/gestao/grade', label: 'Grade', icon: CalendarDays },
    ],
  },
  { href: '/relatorios', label: 'Relatórios', icon: BarChart3, tone: 'primary' },
];

function allNavHrefs(): string[] {
  return NAV.flatMap((entry) =>
    isGroup(entry) ? entry.items.map((item) => item.href) : [entry.href],
  );
}

function matchesPath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Picks the most specific (longest) nav href matching the current path,
 * so a shorter sibling route (e.g. /recepcao) never lights up alongside a
 * more specific one that happens to share its prefix (e.g. /recepcao/chegada). */
function activeHref(pathname: string): string | null {
  const candidates = allNavHrefs().filter((href) => matchesPath(pathname, href));
  if (candidates.length === 0) return null;
  return candidates.reduce((longest, href) =>
    href.length > longest.length ? href : longest,
  );
}

export function activeSectionLabel(pathname: string): string {
  for (const entry of NAV) {
    if (isGroup(entry)) {
      if (entry.items.some((item) => pathname.startsWith(item.href))) {
        return entry.label;
      }
    } else if (pathname.startsWith(entry.href)) {
      return entry.label;
    }
  }
  return 'Painel';
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const currentActiveHref = activeHref(pathname);
  const isActive = (href: string) => href === currentActiveHref;
  const { user } = useAuth();

  const visibleNav = user
    ? NAV.map((entry) =>
        isGroup(entry)
          ? { ...entry, items: entry.items.filter((item) => isRouteAllowed(user.role, item.href)) }
          : entry,
      ).filter((entry) => (isGroup(entry) ? entry.items.length > 0 : isRouteAllowed(user.role, entry.href)))
    : NAV;

  return (
    <div className="flex h-full flex-col bg-shell">
      <div className="relative flex h-18 shrink-0 items-center justify-center bg-linear-to-b from-brand-blue to-brand-blue-dark px-4 shadow-[0_4px_18px_-6px_rgba(4,16,32,0.45)]">
        <Image
          src="/brand/logo-full-on-blue.png"
          alt="Da Vinci Medical"
          width={220}
          height={90}
          className="h-14 w-auto"
          priority
        />
      </div>

      <nav className="scrollbar-none flex flex-1 flex-col gap-5 overflow-y-auto px-2.5 py-2">
        {visibleNav.map((entry, i) =>
          isGroup(entry) ? (
            <div key={entry.label + i}>
              <p
                className={cn(
                  'mb-1 px-1.5 text-[10.5px] font-bold uppercase tracking-wider',
                  toneClasses[entry.tone].label,
                )}
              >
                {entry.label}
              </p>
              <div className="flex flex-col gap-1">
                {entry.items.map((item) => (
                  <SidebarBlock
                    key={item.href}
                    item={item}
                    tone={entry.tone}
                    active={isActive(item.href)}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            </div>
          ) : (
            <SidebarBlock
              key={entry.href}
              item={entry}
              tone={entry.tone}
              active={isActive(entry.href)}
              onNavigate={onNavigate}
            />
          ),
        )}
      </nav>

      <div className="shrink-0 border-t border-shell-border px-4 py-2.5 text-center text-[11px] text-foreground-subtle">
        Da Vinci SAÚDE · v{packageJson.version}
      </div>
    </div>
  );
}

function SidebarBlock({
  item,
  tone,
  active,
  onNavigate,
}: {
  item: NavLeaf;
  tone: Tone;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const t = toneClasses[tone];

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-2 rounded-lg border px-2.25 font-semibold leading-tight transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
        active
          ? cn(t.active, 'text-navy shadow-card')
          : 'border-transparent text-navy/75 hover:border-border hover:bg-surface hover:shadow-soft',
      )}
      style={{
        fontSize: 'var(--text-ui-label)',
        paddingTop: 'clamp(5px, 0.7vh, 9px)',
        paddingBottom: 'clamp(5px, 0.7vh, 9px)',
      }}
    >
      <span
        className={cn('flex shrink-0 items-center justify-center rounded-md', t.icon)}
        style={{ width: 'clamp(32px, 4.2vh, 38.5px)', height: 'clamp(32px, 4.2vh, 38.5px)' }}
      >
        <Icon className="h-[55%] w-[55%]" strokeWidth={active ? 2.25 : 1.9} />
      </span>
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-70 shrink-0 border-r border-shell-border xl:block">
      <SidebarContent />
    </aside>
  );
}
