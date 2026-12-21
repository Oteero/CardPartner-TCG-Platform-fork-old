import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Coins, Eye, PackageOpen, Sparkles, Trophy } from 'lucide-react';
import { fetchCartas } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TcgImage } from '@/components/tcg/TcgImage';
import { EASE_OUT } from '@/lib/motion';
import type { CartaDto } from '@/types/api';

const SETS = ['OP09', 'OP08', 'OP07', 'OP06', 'OP05', 'OP01', 'EB01', 'PRB01'];

interface PackCard {
  carta: CartaDto;
  revealed: boolean;
  isHit: boolean;
}

function pickRandom<T>(arr: T[]): T | null {
  if (arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

export function PackOpenerPage() {
  const [selectedSet, setSelectedSet] = useState('OP09');
  const [pool, setPool] = useState<CartaDto[]>([]);
  const [loadingPool, setLoadingPool] = useState(true);
  const [pack, setPack] = useState<PackCard[] | null>(null);
  const [packsOpened, setPacksOpened] = useState(0);
  const [sessionValue, setSessionValue] = useState(0);
  const [topHits, setTopHits] = useState<CartaDto[]>([]);

  useEffect(() => {
    let active = true;
    setLoadingPool(true);
    setPack(null);
    fetchCartas({ expansion: [selectedSet], size: 100 })
      .then((res) => {
        if (active) setPool(res.items.filter((c) => Boolean(c.imagen)));
      })
      .finally(() => {
        if (active) setLoadingPool(false);
      });
    return () => {
      active = false;
    };
  }, [selectedSet]);

  const registerHits = useCallback((cards: PackCard[]) => {
    const newHits = cards
      .filter((c) => c.isHit)
      .map((c) => c.carta);
    if (newHits.length === 0) return;
    setTopHits((prev) => {
      const merged = [...newHits, ...prev];
      const unique = merged.filter(
        (c, idx, arr) => arr.findIndex((x) => x.idCarta === c.idCarta) === idx,
      );
      unique.sort((a, b) => (b.precio ?? 0) - (a.precio ?? 0));
      return unique.slice(0, 6);
    });
  }, []);

  const handleOpenPack = () => {
    if (pool.length < 6) return;
    const commons = pool.filter((c) => (c.precio ?? 0) < 3 && c.tipo !== 'LIDER');
    const uncommons = pool.filter((c) => (c.precio ?? 0) >= 1 && (c.precio ?? 0) < 15);
    const hits = pool.filter(
      (c) => (c.precio ?? 0) >= 10 || c.idCarta.includes('_p') || c.tipo === 'LIDER',
    );

    const chosen: PackCard[] = [];
    const used = new Set<string>();

    const addFrom = (source: CartaDto[]) => {
      const fallback = source.length > 0 ? source : pool;
      for (let attempt = 0; attempt < 15; attempt++) {
        const candidate = pickRandom(fallback);
        if (candidate && !used.has(candidate.idCarta)) {
          used.add(candidate.idCarta);
          const isHit =
            (candidate.precio ?? 0) >= 10 ||
            candidate.idCarta.includes('_p') ||
            candidate.tipo === 'LIDER';
          chosen.push({ carta: candidate, revealed: false, isHit });
          return;
        }
      }
      const any = pickRandom(pool);
      if (any) {
        chosen.push({
          carta: any,
          revealed: false,
          isHit: (any.precio ?? 0) >= 10 || any.idCarta.includes('_p'),
        });
      }
    };

    for (let i = 0; i < 4; i++) addFrom(commons);
    addFrom(uncommons);
    addFrom(hits);

    const packVal = chosen.reduce((sum, item) => sum + (item.carta.precio ?? 0), 0);
    setPack(chosen);
    setPacksOpened((n) => n + 1);
    setSessionValue((v) => v + packVal);
  };

  const handleFlip = (index: number) => {
    setPack((prev) => {
      if (!prev) return prev;
      const next = prev.map((c, i) => (i === index ? { ...c, revealed: true } : c));
      if (next[index].revealed && next[index].isHit) {
        registerHits([next[index]]);
      }
      return next;
    });
  };

  const handleRevealAll = () => {
    setPack((prev) => {
      if (!prev) return prev;
      const next = prev.map((c) => ({ ...c, revealed: true }));
      registerHits(next);
      return next;
    });
  };

  const packValue = pack
    ? pack.reduce((sum, item) => sum + (item.revealed ? item.carta.precio ?? 0 : 0), 0)
    : 0;
  const allRevealed = pack ? pack.every((c) => c.revealed) : false;

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <Badge variant="gold" className="mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Apertura Virtual
          </Badge>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Simulador de Sobres
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Elige una expansión, abre sobres de 6 cartas reales y descubre el valor de tus hits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-surface px-4 py-2 text-xs text-ink-secondary tabular-nums">
            Sobres abiertos: <strong className="text-ink">{packsOpened}</strong>
          </div>
          <div className="rounded-xl border border-emerald/30 bg-emerald/10 px-4 py-2 text-xs font-semibold text-emerald-300 tabular-nums">
            <Coins className="mr-1 inline h-3.5 w-3.5" />
            Sesión: ${sessionValue.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Set Selector */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {SETS.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setSelectedSet(code)}
            className={`cursor-pointer rounded-xl border px-3.5 py-2 font-display text-xs font-bold tracking-wider transition-colors ${
              selectedSet === code
                ? 'border-accent bg-accent text-white shadow-[0_6px_18px_rgba(225,29,72,0.3)]'
                : 'border-white/10 bg-surface text-ink-secondary hover:border-white/25 hover:text-ink'
            }`}
          >
            {code}
          </button>
        ))}
      </div>

      {/* Pack Stage */}
      <section className="relative overflow-hidden rounded-3xl border border-white/12 bg-surface/90 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-inset ring-white/5 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background:
              'radial-gradient(circle at 50% 0%, rgba(225,29,72,0.22), transparent 55%), radial-gradient(circle at 80% 90%, rgba(245,158,11,0.14), transparent 45%)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center">
          {!pack ? (
            <div className="flex flex-col items-center py-6">
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, rotate: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleOpenPack}
                disabled={loadingPool || pool.length < 6}
                className="group relative flex h-[280px] w-[200px] cursor-pointer flex-col items-center justify-between overflow-hidden rounded-2xl border border-gold/45 bg-gradient-to-br from-[#1f1024] via-base to-[#1a1f36] p-5 shadow-[0_24px_55px_rgba(225,29,72,0.28)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="h-2 w-full rounded-full bg-gradient-to-r from-accent via-gold to-accent opacity-80" />
                <div className="text-center">
                  <img
                    src="/brand/logo-emblem.png"
                    alt="CardPartner"
                    className="mx-auto mb-3 h-16 w-16 rounded-2xl border border-gold/40 object-cover shadow-lg"
                  />
                  <div className="font-display text-2xl font-extrabold tracking-tight text-white">
                    {selectedSet}
                  </div>
                  <div className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-amber-300">
                    Booster Pack
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-ink-secondary">
                  {loadingPool ? 'Cargando set…' : 'Toca para abrir'}
                </span>
              </motion.button>

              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handleOpenPack}
                disabled={loadingPool || pool.length < 6}
                className="mt-6"
              >
                <PackageOpen className="h-4 w-4" /> Abrir Sobre ({selectedSet})
              </Button>
            </div>
          ) : (
            <div className="w-full">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Badge variant="gold">Set {selectedSet}</Badge>
                  <span className="text-sm font-semibold text-emerald-300 tabular-nums">
                    Valor revelado: ${packValue.toFixed(2)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!allRevealed && (
                    <Button type="button" variant="secondary" size="sm" onClick={handleRevealAll}>
                      <Eye className="h-4 w-4" /> Revelar todas
                    </Button>
                  )}
                  <Button type="button" variant="primary" size="sm" onClick={handleOpenPack}>
                    <PackageOpen className="h-4 w-4" /> Abrir otro sobre
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                <AnimatePresence>
                  {pack.map((item, idx) => (
                    <motion.div
                      key={`${packsOpened}-${item.carta.idCarta}-${idx}`}
                      initial={{ opacity: 0, scale: 0.85, y: 16 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ duration: 0.28, delay: idx * 0.05, ease: EASE_OUT }}
                      className="flex flex-col"
                    >
                      {!item.revealed ? (
                        <motion.button
                          type="button"
                          whileHover={{ y: -6, scale: 1.02 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => handleFlip(idx)}
                          className="group relative aspect-[5/7] w-full cursor-pointer overflow-hidden rounded-xl border border-gold/40 bg-elevated shadow-[0_12px_28px_rgba(0,0,0,0.5)]"
                        >
                          <img
                            src="/brand/card-back.png"
                            alt="Carta boca abajo"
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                          />
                          <span className="absolute inset-x-2 bottom-2 rounded-lg bg-base/85 py-1 text-center font-display text-[10px] font-bold uppercase tracking-wider text-amber-300 backdrop-blur-sm">
                            Voltear
                          </span>
                        </motion.button>
                      ) : (
                        <motion.div
                          initial={{ scale: 0.9, opacity: 0.6 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.24, ease: EASE_OUT }}
                          className={`relative flex flex-col overflow-hidden rounded-xl border bg-elevated p-1.5 ${
                            item.isHit
                              ? 'border-gold shadow-[0_0_24px_rgba(245,158,11,0.35)] ring-1 ring-gold/50'
                              : 'border-white/12'
                          }`}
                        >
                          {item.isHit && (
                            <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-gold px-2 py-0.5 font-display text-[9px] font-extrabold uppercase text-base shadow">
                              HIT
                            </span>
                          )}
                          <Link to={`/cartas/${encodeURIComponent(item.carta.idCarta)}`}>
                            <TcgImage
                              src={item.carta.imagen}
                              alt={item.carta.nombreCarta}
                              aspectClassName="aspect-[5/7]"
                            />
                          </Link>
                          <div className="mt-1.5 px-1">
                            <Link
                              to={`/cartas/${encodeURIComponent(item.carta.idCarta)}`}
                              className="line-clamp-1 text-xs font-bold text-ink hover:text-accent-hover"
                            >
                              {item.carta.nombreCarta}
                            </Link>
                            <div className="mt-0.5 flex items-center justify-between text-[11px] tabular-nums">
                              <span className="text-ink-muted">{item.carta.idCarta}</span>
                              <span className="font-bold text-emerald-300">
                                {item.carta.precio > 0 ? `$${item.carta.precio.toFixed(2)}` : '—'}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Top Hits Strip */}
      {topHits.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-extrabold text-ink">
            <Trophy className="h-5 w-5 text-gold" /> Mejores Hits de la Sesión
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {topHits.map((c) => (
              <Link
                key={c.idCarta}
                to={`/cartas/${encodeURIComponent(c.idCarta)}`}
                className="flex flex-col overflow-hidden rounded-xl border border-gold/30 bg-surface p-2 transition-transform hover:-translate-y-1"
              >
                <TcgImage src={c.imagen} alt={c.nombreCarta} aspectClassName="aspect-[5/7]" />
                <div className="mt-1.5 flex items-center justify-between px-0.5 text-[11px]">
                  <span className="truncate font-bold text-ink">{c.idCarta}</span>
                  <span className="font-bold text-emerald-300 tabular-nums">
                    ${(c.precio ?? 0).toFixed(2)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
