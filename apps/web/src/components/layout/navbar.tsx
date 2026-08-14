'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown, LogOut } from 'lucide-react';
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

const navItemBase =
  'flex h-full items-center border-b-2 border-transparent px-3 text-sm font-medium text-white/65 transition-colors hover:text-white';
const navItemActive = 'border-accent text-white';
const dropdownTriggerClass =
  'flex h-full items-center gap-1 rounded-none border-b-2 border-transparent px-3 text-sm font-medium text-white/65 transition-colors hover:text-white data-[state=open]:text-white';
const dropdownTriggerActiveClass = 'border-accent text-white';

export function Navbar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  const isActive = (href: string) => pathname.startsWith(href);
  const isAlasActive = pathname.startsWith('/alas');
  const isGestaoActive =
    pathname.startsWith('/pacientes') || pathname.startsWith('/relatorios');

  return (
    <header className="sticky top-0 z-30 border-b border-black/20 bg-navy">
      <div className="mx-auto flex h-16 max-w-[1400px] items-stretch gap-1 px-4">
        <Link
          href="/dashboard"
          className="mr-4 flex shrink-0 items-center gap-2.5"
        >
          <Image
            src="/brand/logo-icon.png"
            alt="Da Vinci SAÚDE"
            width={32}
            height={32}
            className="h-8 w-8"
            priority
          />
          <span className="font-serif text-base font-semibold tracking-tight text-white">
            Da Vinci<span className="text-accent"> SAÚDE</span>
          </span>
        </Link>

        <nav className="flex flex-1 items-stretch gap-1 overflow-x-auto">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(navItemBase, isActive(link.href) && navItemActive)}
            >
              {link.label}
            </Link>
          ))}

          <Dropdown
            trigger={
              <>
                Alas <ChevronDown className="h-3.5 w-3.5" />
              </>
            }
            active={isAlasActive}
            triggerClassName={cn(
              dropdownTriggerClass,
              isAlasActive && dropdownTriggerActiveClass,
            )}
          >
            <DropdownItem asChild>
              <Link href="/alas/observacao">Observação (PS)</Link>
            </DropdownItem>
            <DropdownItem asChild>
              <Link href="/alas/internacao">Internação (Alas)</Link>
            </DropdownItem>
          </Dropdown>

          <Dropdown
            trigger={
              <>
                Gestão <ChevronDown className="h-3.5 w-3.5" />
              </>
            }
            active={isGestaoActive}
            triggerClassName={cn(
              dropdownTriggerClass,
              isGestaoActive && dropdownTriggerActiveClass,
            )}
          >
            <DropdownItem asChild>
              <Link href="/pacientes">Histórico de Pacientes</Link>
            </DropdownItem>
            <DropdownItem asChild>
              <Link href="/relatorios">Relatórios</Link>
            </DropdownItem>
          </Dropdown>
        </nav>

        <div className="flex shrink-0 items-center">
          <button
            onClick={logout}
            className="flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-2 text-sm font-medium text-white/90 transition-colors hover:bg-white/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}
