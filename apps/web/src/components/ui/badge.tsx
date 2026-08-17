import { cn } from '@/lib/cn';
import { ARRIVAL_URGENCY_LABELS, RISK_LABELS, STATUS_LABELS } from '@/lib/format';
import type { ArrivalType, EncounterStatus, RiskLevel } from '@/lib/types';

export interface ChipTone {
  text: string;
}

export const riskTones: Record<RiskLevel, ChipTone> = {
  VERMELHO: { text: 'text-danger' },
  LARANJA: { text: 'text-accent' },
  AMARELO: { text: 'text-warning' },
  VERDE: { text: 'text-success' },
  AZUL: { text: 'text-primary' },
};

export function Chip({
  tone,
  className,
  children,
}: {
  tone: ChipTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn('text-[13.5px] font-semibold tracking-tight', tone.text, className)}>
      {children}
    </span>
  );
}

const RISK_PILL_CLASSES: Record<RiskLevel, string> = {
  VERMELHO: 'bg-danger',
  LARANJA: 'bg-accent',
  AMARELO: 'bg-warning',
  VERDE: 'bg-success',
  AZUL: 'bg-primary',
};

/** Solid colored pill for risk level — used on ward queues (Observação,
 * Internação) where risk needs to stand out at a glance, unlike the plain
 * text `RiskBadge` used everywhere else. */
export function RiskPill({
  level,
  className,
}: {
  level: RiskLevel | null | undefined;
  className?: string;
}) {
  if (!level) {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded-full bg-surface-sunken px-3 py-1 text-[13px] font-semibold text-foreground-muted',
          className,
        )}
      >
        Não classificado
      </span>
    );
  }
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold text-white',
        RISK_PILL_CLASSES[level],
        className,
      )}
    >
      {RISK_LABELS[level]}
    </span>
  );
}

const ARRIVAL_URGENCY_CLASSES: Record<ArrivalType, string> = {
  RETORNO_AGENDADO: 'bg-success',
  ESPONTANEA: 'bg-warning',
  ENCAMINHAMENTO: 'bg-warning',
  AMBULANCIA_EMERGENCIA: 'bg-danger',
};

/** Solid colored pill for arrival urgency — derived from `arrivalType`,
 * used in the pre-triage confirmation modal. */
export function ArrivalUrgencyPill({
  arrivalType,
  className,
}: {
  arrivalType: ArrivalType;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold text-white',
        ARRIVAL_URGENCY_CLASSES[arrivalType],
        className,
      )}
    >
      {ARRIVAL_URGENCY_LABELS[arrivalType]}
    </span>
  );
}

const riskBorderClasses: Record<RiskLevel, string> = {
  VERMELHO: 'border-l-4 border-l-danger',
  LARANJA: 'border-l-4 border-l-accent',
  AMARELO: 'border-l-4 border-l-warning',
  VERDE: 'border-l-4 border-l-success',
  AZUL: 'border-l-4 border-l-primary',
};

export function riskAccentClass(level: RiskLevel | null | undefined): string {
  if (!level) return 'border-l-4 border-l-transparent';
  return riskBorderClasses[level] ?? 'border-l-4 border-l-transparent';
}

export function RiskBadge({
  level,
  className,
}: {
  level: RiskLevel | null | undefined;
  className?: string;
}) {
  if (!level) {
    return (
      <span className={cn('text-[13.5px] font-semibold tracking-tight text-foreground-muted', className)}>
        Não classificado
      </span>
    );
  }

  return (
    <Chip tone={riskTones[level]} className={className}>
      {RISK_LABELS[level]}
    </Chip>
  );
}

const statusTones: Partial<Record<EncounterStatus, ChipTone>> = {
  RECEPCAO: { text: 'text-foreground-muted' },
  AGUARDANDO_TRIAGEM: riskTones.AMARELO,
  EM_TRIAGEM: riskTones.AZUL,
  AGUARDANDO_ATENDIMENTO: riskTones.AMARELO,
  EM_ATENDIMENTO: riskTones.AZUL,
  EM_OBSERVACAO: { text: 'text-observation' },
  AGUARDANDO_INTERNACAO: { text: 'text-observation' },
  FINALIZADO: riskTones.VERDE,
};

export function ActiveBadge({
  active,
  className,
}: {
  active: boolean;
  className?: string;
}) {
  return (
    <Chip tone={active ? riskTones.VERDE : riskTones.VERMELHO} className={className}>
      {active ? 'Ativo' : 'Inativo'}
    </Chip>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: EncounterStatus;
  className?: string;
}) {
  const tone = statusTones[status] ?? riskTones.AZUL;
  return (
    <Chip tone={tone} className={className}>
      {STATUS_LABELS[status]}
    </Chip>
  );
}
