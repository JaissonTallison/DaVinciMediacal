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
  primary: 'bg-primary text-white hover:bg-primary-hover shadow-sm',
  navy: 'bg-navy text-white hover:bg-navy-hover shadow-sm',
  success: 'bg-success text-white hover:opacity-90 shadow-sm',
  warning: 'bg-warning text-white hover:opacity-90 shadow-sm',
  observation: 'bg-observation text-white hover:opacity-90 shadow-sm',
  secondary:
    'bg-surface text-foreground border border-border hover:bg-background',
  danger: 'bg-danger text-white hover:opacity-90 shadow-sm',
  ghost: 'text-foreground-muted hover:bg-background',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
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
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  );
}
