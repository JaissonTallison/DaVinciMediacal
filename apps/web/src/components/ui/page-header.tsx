import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  backHref,
  backLabel = 'Voltar',
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        {backHref && (
          <Link
            href={backHref}
            className="mb-2.5 inline-flex items-center gap-1.5 rounded-md text-[13.5px] font-medium text-foreground-muted outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>
        )}
        {eyebrow && (
          <p className="mb-1 text-[12.5px] font-semibold uppercase tracking-wider text-brand-blue">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[22px] font-semibold tracking-tight text-foreground sm:text-[24px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-[14.5px] text-foreground-muted">
            {description}
          </p>
        )}
      </div>
      {action && (
        <div className="flex shrink-0 items-center gap-2">{action}</div>
      )}
    </div>
  );
}
