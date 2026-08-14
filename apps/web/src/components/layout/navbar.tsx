'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dropdown, DropdownItem } from '@/components/ui/dropdown';
import { cn } from '@/lib/cn';
import { useAuth } from '@/lib/auth-context';

const navLinks = [
  { href: '/dashboard', label: 'Painel' },
  { href: '/recepcao', label: 'Recepção' },
  { href: '/triagem', label: 'Triagem' },
  { href: '/atendimento', label: 'Atendimento' },
];

export function Navbar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  const isActive = (href: string) => pathname.startsWith(href);
  const isAlasActive = pathname.startsWith('/alas');
  const isGestaoActive =
    pathname.startsWith('/pacientes') || pathname.startsWith('/relatorios');

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-1 px-4">
        <Link
          href="/dashboard"
          className="mr-4 shrink-0 text-lg font-bold tracking-tight text-primary"
        >
          DA VINCI SAÚDE
        </Link>

        <nav className="flex flex-1 items-center gap-1 overflow-x-auto">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'rounded-md px-3 py-2 text-sm font-medium text-foreground-muted transition-colors hover:bg-background hover:text-foreground',
                isActive(link.href) &&
                  'bg-primary-soft text-primary hover:bg-primary-soft',
              )}
            >
              {link.label}
            </Link>
          ))}

          <Dropdown trigger="Alas" active={isAlasActive}>
            <DropdownItem asChild>
              <Link href="/alas/observacao">Observação (PS)</Link>
            </DropdownItem>
            <DropdownItem asChild>
              <Link href="/alas/internacao">Internação (Alas)</Link>
            </DropdownItem>
          </Dropdown>

          <Dropdown trigger="Gestão" active={isGestaoActive}>
            <DropdownItem asChild>
              <Link href="/pacientes">Histórico de Pacientes</Link>
            </DropdownItem>
            <DropdownItem asChild>
              <Link href="/relatorios">Relatórios</Link>
            </DropdownItem>
          </Dropdown>
        </nav>

        <button
          onClick={logout}
          className="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-foreground-muted transition-colors hover:bg-danger-soft hover:text-danger"
        >
          Sair
        </button>
      </div>
    </header>
  );
}
