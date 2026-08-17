'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { SidebarContent } from '@/components/layout/sidebar';

export function MobileSidebar({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[1px] xl:hidden" />
        <Dialog.Content
          className="fixed inset-y-0 left-0 z-50 w-[85vw] max-w-[300px] outline-none xl:hidden"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Menu de navegação</Dialog.Title>
          <div className="relative h-full shadow-popover">
            <Dialog.Close className="absolute right-3 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-lg text-navy/60 outline-none hover:bg-navy-soft focus-visible:ring-2 focus-visible:ring-primary/40">
              <X className="h-5 w-5" />
              <span className="sr-only">Fechar menu</span>
            </Dialog.Close>
            <SidebarContent onNavigate={() => onOpenChange(false)} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
