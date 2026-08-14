import { cn } from '@/lib/cn';
import { RISK_LABELS, STATUS_LABELS } from '@/lib/format';
import type { EncounterStatus, RiskLevel } from '@/lib/types';

const riskClasses: Record<RiskLevel, string> = {
  VERMELHO: 'bg-danger text-white',
  LARANJA: 'bg-accent text-white',
  AMARELO: 'bg-warning text-white',
  VERDE: 'bg-success text-white',
  AZUL: 'bg-primary text-white',
};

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
          'inline-flex items-center rounded-full bg-background px-2.5 py-0.5 text-xs font-medium text-foreground-muted',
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
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        riskClasses[level],
        className,
      )}
    >
      {RISK_LABELS[level]}
    </span>
  );
}

const statusClasses: Partial<Record<EncounterStatus, string>> = {
  RECEPCAO: 'bg-background text-foreground-muted',
  AGUARDANDO_TRIAGEM: 'bg-warning-soft text-warning',
  EM_TRIAGEM: 'bg-primary-soft text-primary',
  AGUARDANDO_ATENDIMENTO: 'bg-warning-soft text-warning',
  EM_ATENDIMENTO: 'bg-primary-soft text-primary',
  EM_OBSERVACAO: 'bg-observation-soft text-observation',
  AGUARDANDO_INTERNACAO: 'bg-observation-soft text-observation',
  FINALIZADO: 'bg-success-soft text-success',
};

export function StatusBadge({
  status,
  className,
}: {
  status: EncounterStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        statusClasses[status],
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
