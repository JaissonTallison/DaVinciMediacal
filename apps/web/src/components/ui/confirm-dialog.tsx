'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle, CircleCheck, HelpCircle, X, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

const DEFAULT_ICONS: Record<string, LucideIcon> = {
  danger: AlertTriangle,
  warning: AlertTriangle,
  success: CircleCheck,
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'primary',
  icon,
  loading = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: React.ComponentProps<typeof Button>['variant'];
  icon?: LucideIcon;
  loading?: boolean;
  onConfirm: () => void;
}) {
  const Icon = icon ?? DEFAULT_ICONS[variant ?? 'primary'] ?? HelpCircle;

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-sm -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-border bg-surface shadow-popover">
          <div className="flex shrink-0 flex-col gap-1 border-b border-border px-5 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <Dialog.Title className="truncate text-(length:--text-ui-label) font-semibold tracking-tight text-foreground">
                  {title}
                </Dialog.Title>
              </div>
              {!loading && (
                <Dialog.Close className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-foreground-subtle outline-none transition-colors hover:bg-surface-sunken hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/40">
                  <X className="h-4.5 w-4.5" />
                </Dialog.Close>
              )}
            </div>
            {description && (
              <Dialog.Description className="text-[13px] text-foreground-muted">
                {description}
              </Dialog.Description>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              disabled={loading}
              onClick={() => onOpenChange(false)}
            >
              {cancelLabel}
            </Button>
            <Button
              type="button"
              variant={variant}
              disabled={loading}
              onClick={onConfirm}
            >
              {loading ? 'Processando...' : confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
