import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/card';
import { StatSkeleton } from '@/components/ui/states';
import { cn } from '@/lib/cn';

type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'observation' | 'navy';

const toneClasses: Record<Tone, string> = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  observation: 'bg-observation-soft text-observation',
  navy: 'bg-navy-soft text-navy',
};

export function StatTile({
  label,
  value,
  loading,
  icon: Icon,
  tone = 'primary',
  href,
  suffix,
  meta,
  className,
}: {
  label: string;
  value?: string | number;
  loading?: boolean;
  icon: LucideIcon;
  tone?: Tone;
  href?: string;
  suffix?: string;
  meta?: React.ReactNode;
  className?: string;
}) {
  const body = (
    <Card interactive className={cn('h-full', href && 'cursor-pointer', className)}>
      <CardBody className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-[12.5px] font-semibold uppercase tracking-wider text-foreground-subtle">
            {label}
          </p>
          {loading ? (
            <div className="mt-2.5">
              <StatSkeleton />
            </div>
          ) : (
            <p className="mt-2 text-[30px] font-semibold leading-none tabular-nums text-foreground">
              {value ?? 0}
            </p>
          )}
          {suffix && !loading && (
            <p className="mt-2 text-[13px] text-foreground-muted">{suffix}</p>
          )}
          {meta}
        </div>
        <span
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg',
            toneClasses[tone],
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </CardBody>
    </Card>
  );

  return href ? (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  );
}
