import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Crown,
  Gamepad2,
  Hammer,
  Layers,
  Loader2,
  PackageOpen,
  Search,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { fetchCartas, fetchMazos } from '@/lib/api';
import { TcgImage } from '@/components/tcg/TcgImage';
import { EASE_OUT } from '@/lib/motion';
import type { CartaDto, MazoDto } from '@/types/api';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const quickLinks = [
  { to: '/simulador', label: 'Simulador de Partida', icon: Gamepad2, color: 'text-sky-300' },
  { to: '/sobres', label: 'Abrir Sobres', icon: PackageOpen, color: 'text-amber-300' },
  { to: '/deck-builder', label: 'Constructor de Mazos', icon: Hammer, color: 'text-accent-hover' },
  { to: '/mazos/meta', label: 'Mazos META', icon: Crown, color: 'text-amber-300' },
  { to: '/cartas', label: 'Catálogo de Cartas', icon: Layers, color: 'text-emerald-300' },
  { to: '/torneos', label: 'Torneos Competitivos', icon: Trophy, color: 'text-sky-300' },
  { to: '/perfil', label: 'Mi Perfil', icon: User, color: 'text-rose-300' },
];

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [cartas, setCartas] = useState<CartaDto[]>([]);
  const [mazos, setMazos] = useState<MazoDto[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setQuery('');
      setCartas([]);
      setMazos([]);
      const id = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 2) {
      setCartas([]);
      setMazos([]);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const [cRes, mRes] = await Promise.all([
          fetchCartas({ nombre: q, size: 5 }),
          fetchMazos({ nombre: q, size: 3 }),
        ]);
        if (active) {
          setCartas(cRes.items);
          setMazos(mRes.items);
        }
      } catch {
        if (active) {
          setCartas([]);
          setMazos([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  const handleEnter = () => {
    if (cartas[0]) {
      go(`/cartas/${encodeURIComponent(cartas[0].idCarta)}`);
    } else if (mazos[0]) {
      go(`/mazos/${mazos[0].idMazo}`);
    } else if (query.trim()) {
      go(`/cartas?nombre=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: EASE_OUT }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-[10vh] backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Buscador rápido"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/14 bg-elevated/95 shadow-[0_32px_90px_rgba(0,0,0,0.72)] backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-5 w-5 shrink-0 text-accent-hover" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleEnter();
                }}
                placeholder="Buscar cartas (Shanks, OP09-001...) o mazos..."
                style={{ color: '#f8fafc' }}
                className="flex-1 bg-transparent text-sm text-ink caret-rose-400 placeholder:text-ink-muted focus:outline-none sm:text-[16px]"
              />
              {loading && <Loader2 className="h-4 w-4 animate-spin text-ink-muted" />}
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar buscador"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-surface text-ink-muted transition-colors hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {query.trim().length < 2 ? (
                <div>
                  <div className="px-2 pb-2 font-display text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    Accesos rápidos
                  </div>
                  <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {quickLinks.map(({ to, label, icon: Icon, color }) => (
                      <button
                        key={to}
                        type="button"
                        onClick={() => go(to)}
                        className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink-secondary transition-colors hover:bg-white/6 hover:text-ink"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className={`h-4 w-4 ${color}`} />
                          {label}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartas.length > 0 && (
                    <div>
                      <div className="px-2 pb-2 font-display text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                        Cartas
                      </div>
                      <div className="space-y-1">
                        {cartas.map((c) => (
                          <button
                            key={c.idCarta}
                            type="button"
                            onClick={() => go(`/cartas/${encodeURIComponent(c.idCarta)}`)}
                            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-white/6"
                          >
                            <div className="h-12 w-9 shrink-0 overflow-hidden rounded-md border border-white/10 bg-base">
                              <TcgImage src={c.imagen} alt={c.nombreCarta} aspectClassName="h-full w-full" fit="cover" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-ink">
                                {c.nombreCarta}
                              </div>
                              <div className="text-xs text-ink-muted">
                                {c.idCarta} · {c.color ?? '—'} · {c.tipo}
                              </div>
                            </div>
                            {c.precio > 0 && (
                              <span className="rounded-full border border-emerald/30 bg-emerald/10 px-2.5 py-0.5 text-xs font-bold text-emerald-300 tabular-nums">
                                ${c.precio.toFixed(2)}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {mazos.length > 0 && (
                    <div>
                      <div className="px-2 pb-2 font-display text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                        Mazos
                      </div>
                      <div className="space-y-1">
                        {mazos.map((m) => (
                          <button
                            key={m.idMazo}
                            type="button"
                            onClick={() => go(`/mazos/${m.idMazo}`)}
                            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-white/6"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-sm font-semibold text-ink">
                                {m.nombreMazo}
                              </div>
                              <div className="text-xs text-ink-muted">
                                {m.esOficial ? 'META' : 'Comunidad'} · {m.usuarioCreador?.apodoUsuario ?? 'Jugador'}
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {!loading && cartas.length === 0 && mazos.length === 0 && (
                    <div className="py-8 text-center text-sm text-ink-muted">
                      Sin resultados para «{query.trim()}».
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/8 bg-base/50 px-4 py-2 text-[11px] text-ink-muted">
              <span>Pulsa Enter para abrir el primer resultado</span>
              <span className="rounded border border-white/12 bg-surface px-1.5 py-0.5 font-mono">
                ESC
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
