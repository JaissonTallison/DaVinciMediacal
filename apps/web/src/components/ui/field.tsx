import { cn } from '@/lib/cn';

export function Field({
  label,
  error,
  className,
  compact,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  compact?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label
        className={cn(
          'block font-medium text-foreground',
          compact ? 'mb-1 text-[13px]' : 'mb-1.5 text-[14.5px]',
        )}
      >
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-[13px] text-danger">{error}</p>}
    </div>
  );
}

export const inputClass =
  'w-full min-h-11 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[14.5px] text-foreground outline-none transition-colors placeholder:text-foreground-subtle focus:border-primary focus:ring-2 focus:ring-primary/15';

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(inputClass, 'min-h-24 resize-y', className)}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(inputClass, className)} {...props} />;
}
