'use client';

import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function SearchInput({
  value,
  onChange,
  onSearch,
  onClear,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  onClear: () => void;
  placeholder: string;
  label: string;
}) {
  return (
    <form
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch();
      }}
    >
      <div className="flex-1">
        <label className="mb-1.5 block text-[14.5px] font-medium text-foreground">
          {label}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-foreground-subtle" />
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="min-h-11 w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-3 text-[14.5px] outline-none transition-colors placeholder:text-foreground-subtle focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </div>
      </div>
      <div className="flex gap-2">
        <Button type="submit">Buscar</Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            onChange('');
            onClear();
          }}
        >
          <X className="h-4 w-4" />
          Limpar
        </Button>
      </div>
    </form>
  );
}
