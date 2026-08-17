'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

export function Table({ children }: { children: React.ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const check = () => setScrollable(el.scrollWidth > el.clientWidth + 1);
    check();

    const resizeObserver = new ResizeObserver(check);
    resizeObserver.observe(el);
    return () => resizeObserver.disconnect();
  }, []);

  return (
    <div className="relative">
      <div ref={scrollRef} className="overflow-x-auto">
        <table className="w-full min-w-160 text-left text-[14.5px]">
          {children}
        </table>
      </div>
      {scrollable && (
        <>
          <span className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-surface to-transparent" />
          <p className="border-t border-border px-4 py-2 text-[12.5px] text-foreground-subtle sm:hidden">
            ← Arraste para o lado para ver mais colunas
          </p>
        </>
      )}
    </div>
  );
}

export function TableHead({ children }: { children: React.ReactNode }) {
  return (
    <thead>
      <tr className="border-b border-border bg-surface-sunken/60 text-[12.5px] font-semibold uppercase tracking-wider text-foreground-muted">
        {children}
      </tr>
    </thead>
  );
}

export function Th({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <th className={cn('px-4 py-3.5 font-semibold', className)}>{children}</th>
  );
}

export function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-border">{children}</tbody>;
}

export function Tr({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <tr className={cn('transition-colors hover:bg-surface-sunken/60', className)}>
      {children}
    </tr>
  );
}

export function Td({
  children,
  className,
  colSpan,
}: {
  children: React.ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <td colSpan={colSpan} className={cn('px-4 py-4 align-middle text-foreground', className)}>
      {children}
    </td>
  );
}
