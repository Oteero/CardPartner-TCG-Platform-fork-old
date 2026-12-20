import { cn } from '@/lib/utils';

type BadgeVariant = 'accent' | 'gold' | 'emerald' | 'blue' | 'neutral';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  accent: 'bg-accent/15 text-rose-300 border-accent/35',
  gold: 'bg-gold/15 text-amber-300 border-gold/35',
  emerald: 'bg-emerald/15 text-emerald-300 border-emerald/35',
  blue: 'bg-sky-accent/15 text-sky-300 border-sky-accent/35',
  neutral: 'bg-white/8 text-ink-secondary border-white/12',
};

export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-wider whitespace-nowrap',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
