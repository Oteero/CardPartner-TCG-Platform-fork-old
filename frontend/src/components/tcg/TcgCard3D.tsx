import { useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface TcgCard3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Efecto "Carta TCG" solo en escritorio con puntero fino y sin reduced-motion.
 * Escribe transform y variables del brillo especular directamente en refs (0 re-renders en React).
 */
export function TcgCard3D({ children, className, maxTilt = 6 }: TcgCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const canTilt = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canTilt() || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 2 * maxTilt;
    const rotateX = (0.5 - py) * 2 * maxTilt;

    cardRef.current.style.transition = 'transform 80ms cubic-bezier(0.23, 1, 0.32, 1)';
    cardRef.current.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`;

    if (sheenRef.current) {
      sheenRef.current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      sheenRef.current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      sheenRef.current.style.opacity = '1';
    }
  };

  const handlePointerLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transition = 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)';
      cardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn('group relative will-change-transform', className)}
    >
      {children}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-200 ease-[var(--ease-out)]"
        style={{
          background:
            'radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.20) 0%, rgba(244,63,94,0.08) 28%, transparent 62%)',
          mixBlendMode: 'screen',
        }}
      />
    </div>
  );
}
