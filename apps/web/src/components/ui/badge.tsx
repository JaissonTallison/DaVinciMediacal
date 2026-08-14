import { cn } from '@/lib/cn';
import { RISK_LABELS, STATUS_LABELS } from '@/lib/format';
import type { EncounterStatus, RiskLevel } from '@/lib/types';

interface ChipTone {
  bg: string;
  border: string;
  text: string;
  dot: string;
}

const riskTones: Record<RiskLevel, ChipTone> = {
  VERMELHO: {
    bg: 'bg-danger-soft',
    border: 'border-danger/25',
    text: 'text-danger',
    dot: 'bg-danger',
  },
  LARANJA: {
    bg: 'bg-accent-soft',
    border: 'border-accent/25',
    text: 'text-accent',
    dot: 'bg-accent',
  },
  AMARELO: {
    bg: 'bg-warning-soft',
    border: 'border-warning/25',
    text: 'text-warning',
    dot: 'bg-warning',
  },
  VERDE: {
    bg: 'bg-success-soft',
    border: 'border-success/25',
    text: 'text-success',
    dot: 'bg-success',
  },
  AZUL: {
    bg: 'bg-primary-soft',
    border: 'border-primary/25',
    text: 'text-primary',
    dot: 'bg-primary',
  },
};

function Chip({
  tone,
  className,
  children,
}: {
  tone: ChipTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
        tone.bg,
        tone.border,
        tone.text,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', tone.dot)} />
      {children}
    </span>
  );
}

const riskBorderClasses: Partial<Record<RiskLevel, string>> = {
  VERMELHO: 'border-l-4 border-l-danger',
  LARANJA: 'border-l-4 border-l-accent',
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
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground-muted',
          className,
        )}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-foreground-muted/40" />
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
  RECEPCAO: {
    bg: 'bg-background',
    border: 'border-border',
    text: 'text-foreground-muted',
    dot: 'bg-foreground-muted/50',
  },
  AGUARDANDO_TRIAGEM: riskTones.AMARELO,
  EM_TRIAGEM: riskTones.AZUL,
  AGUARDANDO_ATENDIMENTO: riskTones.AMARELO,
  EM_ATENDIMENTO: riskTones.AZUL,
  EM_OBSERVACAO: {
    bg: 'bg-observation-soft',
    border: 'border-observation/25',
    text: 'text-observation',
    dot: 'bg-observation',
  },
  AGUARDANDO_INTERNACAO: {
    bg: 'bg-observation-soft',
    border: 'border-observation/25',
    text: 'text-observation',
    dot: 'bg-observation',
  },
  FINALIZADO: riskTones.VERDE,
};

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
