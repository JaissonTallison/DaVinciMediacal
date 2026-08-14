'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { cn } from '@/lib/cn';

export function Dropdown({
  trigger,
  children,
  active,
  triggerClassName,
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
  active?: boolean;
  triggerClassName?: string;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          className={cn(
            'flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-foreground-muted outline-none transition-colors hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/40',
            active && 'bg-primary-soft text-primary hover:bg-primary-soft',
            triggerClassName,
          )}
        >
          {trigger}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 min-w-[200px] rounded-lg border border-border bg-surface p-1 shadow-lg"
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function DropdownItem({
  children,
  onSelect,
  disabled,
  asChild,
}: {
  children: React.ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  asChild?: boolean;
}) {
  return (
    <DropdownMenu.Item
      asChild={asChild}
      onSelect={onSelect}
      disabled={disabled}
      className={cn(
        'block cursor-pointer rounded-md px-3 py-2 text-sm text-foreground outline-none transition-colors',
        'data-[highlighted]:bg-primary-soft data-[highlighted]:text-primary',
        disabled && 'cursor-not-allowed text-foreground-muted opacity-60',
      )}
    >
      {children}
    </DropdownMenu.Item>
  );
}
