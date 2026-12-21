import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { Flame, Gamepad2, Hammer, Layers } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { TcgImage } from '@/components/tcg/TcgImage';
import { EASE_OUT } from '@/lib/motion';
import type { CartaDto } from '@/types/api';

interface HeroSectionProps {
  featuredCards: CartaDto[];
  totalCartas?: number;
}

export function HeroSection({ featuredCards, totalCartas }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const fanRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const fanY = useTransform(scrollYProgress, [0, 1], [0, 44]);

  const handleMouseMove = (e: React.PointerEvent<HTMLElement>) => {
    if (
      !fanRef.current ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    fanRef.current.style.transform = `translate3d(${(nx * -18).toFixed(1)}px, ${(ny * -12).toFixed(1)}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (fanRef.current) {
      fanRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  };

  const cards = featuredCards.slice(0, 3);

  return (
    <section
      ref={heroRef}
      onPointerMove={handleMouseMove}
      onPointerLeave={handleMouseLeave}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-base shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      {/* Background atmospheric layer (no embedded text) */}
      <motion.div
        initial={{ scale: 1.04, opacity: 0.7 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.65, ease: EASE_OUT }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <img
          src="/brand/hero-bg.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 76% 34%, rgba(225,29,72,0.28) 0%, transparent 44%), radial-gradient(circle at 86% 74%, rgba(245,158,11,0.18) 0%, transparent 38%), radial-gradient(circle at 14% 20%, rgba(56,189,248,0.14) 0%, transparent 42%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
      </motion.div>

      {/* Lateral scrim for guaranteed legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(11,15,25,0.96) 0%, rgba(11,15,25,0.78) 55%, rgba(11,15,25,0.35) 100%)',
        }}
      />

      <div className="relative z-10 grid min-h-[380px] items-center gap-10 px-6 py-12 sm:px-10 sm:py-14 lg:grid-cols-12 lg:min-h-[430px] lg:px-12">
        {/* Front content layer */}
        <div className="max-w-2xl lg:col-span-7">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
          >
            <Badge variant="accent">
              <Flame className="h-3.5 w-3.5" /> One Piece TCG
              {totalCartas ? ` · ${totalCartas.toLocaleString('es-ES')} cartas` : ''}
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.05, ease: EASE_OUT }}
            className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl"
          >
            Construye, explora y domina el{' '}
            <span className="bg-gradient-to-r from-accent-hover via-rose-300 to-gold bg-clip-text text-transparent">
              meta
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0.9, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.08, ease: EASE_OUT }}
            className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-secondary sm:text-[16px]"
          >
            Catálogo actualizado, constructor de mazos con validación automática de reglas, comunidad y traducciones contextuales con IA en un solo lugar.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, delay: 0.18, ease: EASE_OUT }}
            className="mt-7 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap"
          >
            <Link to="/deck-builder" className={buttonClasses('primary', 'lg', 'justify-center')}>
              <Hammer className="h-4 w-4" /> Crear Mazo
            </Link>
            <Link to="/cartas" className={buttonClasses('secondary', 'lg', 'justify-center')}>
              <Layers className="h-4 w-4" /> Explorar Cartas
            </Link>
            <Link
              to="/simulador"
              className={buttonClasses('glass', 'lg', 'justify-center')}
            >
              <Gamepad2 className="h-4 w-4" /> Simulador
            </Link>
          </motion.div>
        </div>

        {/* Decorative middle layer — clickable fanned TCG cards (desktop only) */}
        <motion.div
          style={{ y: fanY }}
          className="relative hidden h-[340px] items-center justify-center lg:col-span-5 lg:flex"
        >
          <div
            ref={fanRef}
            className="relative h-[320px] w-[360px] transition-transform duration-200 ease-[var(--ease-out)] will-change-transform"
          >
            {cards[0] && (
              <motion.div
                initial={{ opacity: 0, y: 26, rotate: -18 }}
                animate={{ opacity: 1, y: 0, rotate: -13 }}
                transition={{ duration: 0.5, delay: 0.12, ease: EASE_OUT }}
                className="absolute left-0 top-10 w-[180px] overflow-hidden rounded-2xl border border-white/15 bg-surface shadow-[0_24px_48px_rgba(0,0,0,0.65)] transition-transform duration-200 hover:-translate-y-2 hover:z-20"
              >
                <Link to={`/cartas/${encodeURIComponent(cards[0].idCarta)}`} title={cards[0].nombreCarta}>
                  <TcgImage src={cards[0].imagen} alt={cards[0].nombreCarta} fit="cover" priority />
                </Link>
              </motion.div>
            )}
            {cards[1] && (
              <motion.div
                initial={{ opacity: 0, y: 28, rotate: 16 }}
                animate={{ opacity: 1, y: 0, rotate: 11 }}
                transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT }}
                className="absolute right-0 top-10 w-[180px] overflow-hidden rounded-2xl border border-white/15 bg-surface shadow-[0_24px_48px_rgba(0,0,0,0.65)] transition-transform duration-200 hover:-translate-y-2 hover:z-20"
              >
                <Link to={`/cartas/${encodeURIComponent(cards[1].idCarta)}`} title={cards[1].nombreCarta}>
                  <TcgImage src={cards[1].imagen} alt={cards[1].nombreCarta} fit="cover" priority />
                </Link>
              </motion.div>
            )}
            {cards[2] && (
              <motion.div
                initial={{ opacity: 0, y: 22, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.48, delay: 0.08, ease: EASE_OUT }}
                className="absolute left-1/2 top-2 z-10 w-[198px] -translate-x-1/2 overflow-hidden rounded-2xl border border-gold/40 bg-surface shadow-[0_30px_65px_rgba(0,0,0,0.75)] ring-1 ring-white/15 transition-transform duration-200 hover:-translate-y-2"
              >
                <Link to={`/cartas/${encodeURIComponent(cards[2].idCarta)}`} title={cards[2].nombreCarta}>
                  <TcgImage src={cards[2].imagen} alt={cards[2].nombreCarta} fit="cover" priority />
                </Link>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
