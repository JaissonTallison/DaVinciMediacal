'use client';

import { useState } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Menu, Search } from 'lucide-react';
import { activeSectionLabel } from '@/components/layout/sidebar';
import { useAuth } from '@/lib/auth-context';
import { ROLE_LABELS } from '@/lib/format';

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const section = activeSectionLabel(pathname);
  const router = useRouter();
  const [query, setQuery] = useState('');

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const value = query.trim();
    if (!value) return;
    router.push(`/pacientes?q=${encodeURIComponent(value)}`);
  };

  return (
    <header className="relative flex h-18 shrink-0 items-center gap-3 bg-linear-to-b from-brand-blue to-brand-blue-dark px-4 shadow-[0_4px_18px_-6px_rgba(4,16,32,0.45)] sm:px-6">
      <div className="flex min-w-0 shrink-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/50 xl:hidden"
          aria-label="Abrir menu de navegação"
        >
          <Menu className="h-5.5 w-5.5" />
        </button>

        <Image
          src="/brand/logo-icon-on-blue.png"
          alt="Da Vinci Medical"
          width={30}
          height={30}
          className="h-7.5 w-7.5 shrink-0 xl:hidden"
        />

        <span className="hidden h-6 w-0.75 shrink-0 rounded-full bg-white/40 xl:block" />

        <p
          className="truncate font-semibold tracking-tight text-white"
          style={{ fontSize: 'var(--text-ui-label)' }}
        >
          {section}
        </p>
      </div>

      <form onSubmit={submitSearch} className="hidden max-w-sm flex-1 lg:block">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-white/55" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar paciente por nome ou CPF..."
            className="h-10.5 w-full rounded-lg border border-white/20 bg-white/10 pl-10 pr-3 text-[14px] text-white outline-none transition-colors placeholder:text-white/55 focus:border-white/50 focus:bg-white/15 focus:ring-2 focus:ring-white/25"
          />
        </div>
      </form>

      {user && (
        <div className="ml-auto flex shrink-0 items-center gap-4">
          <div className="hidden text-right leading-tight sm:block">
            <p className="text-[13.5px] font-medium text-white">
              {user.name}
            </p>
            <p className="text-xs text-white/65">
              {ROLE_LABELS[user.role] ?? user.role}
            </p>
          </div>
          <span className="hidden h-8 w-px shrink-0 bg-white/15 sm:block" />
          <button
            type="button"
            onClick={logout}
            className="group flex h-10 items-center gap-1.5 rounded-lg bg-white px-4 text-[13.5px] font-semibold text-brand-blue-dark shadow-[0_2px_10px_-2px_rgba(0,0,0,0.35)] transition-all outline-none hover:bg-danger hover:text-white hover:shadow-[0_4px_14px_-2px_rgba(194,42,42,0.55)] focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <LogOut className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      )}
    </header>
  );
}
