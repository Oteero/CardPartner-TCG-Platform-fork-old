import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'glass' | 'success';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const baseClasses =
  'inline-flex items-center justify-center gap-2 rounded-lg border font-display font-bold tracking-wide cursor-pointer whitespace-nowrap select-none transition-[transform,background-color,border-color,color,opacity] duration-150 ease-[var(--ease-out)] active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent border-accent text-white shadow-[0_8px_24px_rgba(225,29,72,0.30)] hover:bg-accent-hover hover:border-accent-hover',
  secondary:
    'bg-surface border-white/16 text-ink hover:bg-surface-hover hover:border-white/28',
  ghost:
    'bg-transparent border-white/10 text-ink-secondary hover:bg-white/6 hover:text-ink hover:border-white/20',
  glass:
    'bg-elevated/75 backdrop-blur-md border-white/16 text-ink hover:bg-surface/90 hover:border-white/30',
  success:
    'bg-emerald border-emerald text-emerald-950 hover:bg-emerald-400 hover:border-emerald-400',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-4.5 py-2.5 text-[13px]',
  lg: 'px-6 py-3 text-sm',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(baseClasses, variantClasses[variant], sizeClasses[size], className);
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => (
    <button ref={ref} type={type} className={buttonClasses(variant, size, className)} {...props} />
  ),
);

Button.displayName = 'Button';
