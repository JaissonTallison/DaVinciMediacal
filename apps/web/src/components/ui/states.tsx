import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface-sunken">
        <Icon className="h-5 w-5 text-foreground-subtle" />
      </span>
      <div>
        <p className="text-[15px] font-medium text-foreground">{title}</p>
        {description && (
          <p className="mt-0.5 text-[13.5px] text-foreground-muted">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export function Loading({ label = 'Carregando...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2.5 px-6 py-12 text-[14.5px] text-foreground-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-primary" />
      {label}
    </div>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center px-6 py-12 text-center text-[14.5px] text-danger">
      {message}
    </div>
  );
}

function Bar({ className }: { className?: string }) {
  return (
    <span
      className={`inline-block animate-pulse rounded bg-surface-sunken ${className ?? ''}`}
    />
  );
}

export function TableSkeleton({
  rows = 4,
  columns = 4,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-6 px-4 py-3.5">
          {Array.from({ length: columns }).map((_, c) => (
            <Bar
              key={c}
              className={c === 0 ? 'h-3 w-20' : 'h-3 flex-1 max-w-40'}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function StatSkeleton() {
  return <Bar className="h-7 w-14" />;
}
