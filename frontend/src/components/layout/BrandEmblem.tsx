import { cn } from '@/lib/utils';

type BrandEmblemSize = 'sm' | 'md' | 'lg';

interface BrandEmblemProps {
  size?: BrandEmblemSize;
  className?: string;
}

const sizeClasses: Record<BrandEmblemSize, string> = {
  sm: 'h-7 w-7 rounded-lg',
  md: 'h-9 w-9 rounded-xl',
  lg: 'h-14 w-14 rounded-2xl',
};

export function BrandEmblem({ size = 'md', className }: BrandEmblemProps) {
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-accent/40 bg-base shadow-[0_6px_18px_rgba(225,29,72,0.24)]',
        sizeClasses[size],
        className,
      )}
    >
      <img
        src="/brand/logo-emblem.png"
        alt=""
        className="h-full w-full object-cover"
      />
    </span>
  );
}
