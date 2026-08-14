'use client';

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
        <label className="mb-1 block text-sm font-medium text-foreground">
          {label}
        </label>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
        />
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
          Limpar
        </Button>
      </div>
    </form>
  );
}
