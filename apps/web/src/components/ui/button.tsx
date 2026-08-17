import { cn } from '@/lib/cn';

type Variant =
  | 'primary'
  | 'navy'
  | 'success'
  | 'warning'
  | 'observation'
  | 'secondary'
  | 'danger'
  | 'ghost';
type Size = 'sm' | 'md';

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-brand-blue text-white hover:bg-brand-blue-dark shadow-card hover:shadow-lifted',
  navy: 'bg-navy text-white hover:bg-navy-hover shadow-card hover:shadow-lifted',
  success:
    'bg-success text-white hover:opacity-90 shadow-card hover:shadow-lifted',
  warning:
    'bg-warning text-white hover:opacity-90 shadow-card hover:shadow-lifted',
  observation:
    'bg-observation text-white hover:opacity-90 shadow-card hover:shadow-lifted',
  secondary:
    'bg-surface text-foreground border border-border hover:bg-surface-sunken hover:border-border-strong',
  danger:
    'bg-danger text-white hover:opacity-90 shadow-card hover:shadow-lifted',
  ghost: 'text-foreground-muted hover:bg-surface-sunken hover:text-foreground',
};

const sizeClasses: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[13.5px]',
  md: 'h-11 px-5 text-(length:--text-ui-label)',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  return (
    <button
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  );
}
