import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Hammer,
  Layers,
  Loader2,
  Lock,
  Minus,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ApiError,
  deckBuilderAdd,
  deckBuilderClear,
  deckBuilderRemove,
  deckBuilderSave,
  fetchDeckBuilder,
} from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClasses } from '@/components/ui/Button';
import { TcgCard3D } from '@/components/tcg/TcgCard3D';
import { TcgImage } from '@/components/tcg/TcgImage';
import { EASE_OUT } from '@/lib/motion';
import type { DeckBuilderCatalogResponse } from '@/types/api';

const COLORES_LIDER = ['ROJO', 'VERDE', 'AZUL', 'AMARILLO', 'MORADO', 'NEGRO'];
const TIPOS_CARTA = ['PERSONAJE', 'EVENTO', 'ESCENARIO'];

export function DeckBuilderPage() {
  const { usuario, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [state, setState] = useState<DeckBuilderCatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [colorFiltro, setColorFiltro] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState('');
  const [localSearch, setLocalSearch] = useState('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [saveOpen, setSaveOpen] = useState(false);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [visibilidad, setVisibilidad] = useState<'Público' | 'Privado' | 'Meta'>('Público');
  const [winrate, setWinrate] = useState('50');
  const [saving, setSaving] = useState(false);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 2800);
  };

  const loadCatalog = useCallback(
    async (opts?: { color?: string; tipo?: string; page?: number }) => {
      setLoading(true);
      try {
        const res = await fetchDeckBuilder({
          color: opts?.color ?? colorFiltro,
          tipo: opts?.tipo ?? tipoFiltro,
          page: opts?.page ?? page,
        });
        setState(res);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setState(null);
        } else {
          showToast('err', err instanceof Error ? err.message : 'Error al cargar el constructor.');
        }
      } finally {
        setLoading(false);
      }
    },
    [colorFiltro, tipoFiltro, page],
  );

  useEffect(() => {
    if (authLoading || !usuario) return;
    loadCatalog();
  }, [authLoading, usuario, loadCatalog]);

  const handleAdd = async (idCarta: string, isLeader: boolean) => {
    setBusyId(idCarta);
    try {
      const updated = await deckBuilderAdd(idCarta);
      setState((prev) =>
        prev
          ? {
              ...prev,
              lider: updated.lider,
              items: updated.items,
              totalCartas: updated.totalCartas,
              mazoEditandoId: updated.mazoEditandoId,
            }
          : prev,
      );
      if (updated.message) showToast('ok', updated.message);
      if (isLeader) {
        setPage(1);
        setTipoFiltro('');
        await loadCatalog({ color: '', tipo: '', page: 1 });
      }
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'No se pudo añadir la carta.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (idCarta: string) => {
    setBusyId(idCarta);
    try {
      const updated = await deckBuilderRemove(idCarta);
      setState((prev) =>
        prev
          ? {
              ...prev,
              lider: updated.lider,
              items: updated.items,
              totalCartas: updated.totalCartas,
              mazoEditandoId: updated.mazoEditandoId,
            }
          : prev,
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'No se pudo quitar la carta.');
    } finally {
      setBusyId(null);
    }
  };

  const handleClear = async () => {
    try {
      const updated = await deckBuilderClear();
      setState((prev) =>
        prev
          ? {
              ...prev,
              lider: updated.lider,
              items: updated.items,
              totalCartas: updated.totalCartas,
              mazoEditandoId: updated.mazoEditandoId,
            }
          : prev,
      );
      setPage(1);
      setColorFiltro('');
      setTipoFiltro('');
      await loadCatalog({ color: '', tipo: '', page: 1 });
      showToast('ok', 'Mazo limpiado.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Error al limpiar el mazo.');
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await deckBuilderSave({
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        visibilidad,
        winrate: visibilidad === 'Meta' ? Number(winrate) || 50 : 0,
      });
      setSaveOpen(false);
      navigate(`/mazos/${res.idMazo}`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'No se pudo guardar el mazo.');
    } finally {
      setSaving(false);
    }
  };

  if (!authLoading && !usuario) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-3xl border border-white/10 bg-surface p-8 shadow-2xl">
          <span className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-accent/35 bg-accent/15 text-accent-hover">
            <Lock className="h-6 w-6" />
          </span>
          <h1 className="font-display text-2xl font-extrabold text-ink">Inicia sesión para construir</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Tu mazo se guarda en tu sesión de Tomcat con validación automática de reglas (1 Líder + 50 cartas, máx. 4 copias).
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/login"
              state={{ from: '/deck-builder' }}
              className={buttonClasses('primary', 'md')}
            >
              Iniciar Sesión
            </Link>
            <Link to="/registro" className={buttonClasses('secondary', 'md')}>
              Crear Cuenta
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const total = state?.totalCartas ?? 0;
  const pct = Math.min(100, total * 2);
  const canSave = Boolean(state?.lider && total === 50);
  const filteredCatalog = (state?.catalogo ?? []).filter((c) => {
    if (!localSearch.trim()) return true;
    const q = localSearch.toLowerCase();
    return c.nombreCarta.toLowerCase().includes(q) || c.idCarta.toLowerCase().includes(q);
  });

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
      <div className="mb-6 border-b border-white/8 pb-5">
        <h1 className="flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          <Hammer className="h-7 w-7 text-accent-hover" /> Constructor de Mazos
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Elige un Líder y añade exactamente 50 cartas compatibles (máximo 4 copias por carta base).
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[330px_1fr]">
        {/* Sticky sidebar */}
        <aside className="rounded-2xl border border-white/10 bg-surface p-5 shadow-[0_14px_38px_rgba(0,0,0,0.35)] lg:sticky lg:top-[92px]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-[16px] font-bold text-ink">
              <Layers className="h-4 w-4 text-accent-hover" /> Tu Mazo
            </h2>
            <span
              className={`font-display text-sm font-extrabold tabular-nums ${
                total === 50 ? 'text-emerald-300' : 'text-accent-hover'
              }`}
            >
              {total} / 50
            </span>
          </div>

          <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-elevated">
            <motion.div
              className={`h-full rounded-full ${
                total === 50
                  ? 'bg-emerald'
                  : 'bg-gradient-to-r from-accent to-gold'
              }`}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
            />
          </div>

          {/* Leader slot */}
          <div className="mb-4 border-y border-white/8 py-4 text-center">
            <div className="mb-2 font-display text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Líder
            </div>
            {state?.lider ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-[116px] overflow-hidden rounded-xl border border-white/14 bg-elevated">
                  <TcgImage
                    src={state.lider.imagen}
                    alt={state.lider.nombreCarta}
                    aspectClassName="aspect-[5/7]"
                    priority
                  />
                </div>
                <p className="font-display text-xs font-bold text-ink">{state.lider.nombreCarta}</p>
                {state.lider.color && <Badge variant="accent">{state.lider.color}</Badge>}
              </div>
            ) : (
              <div className="mx-auto flex h-[156px] w-[112px] items-center justify-center rounded-xl border-2 border-dashed border-white/16 bg-elevated px-2 text-xs text-ink-muted">
                Selecciona un Líder
              </div>
            )}
          </div>

          {/* Animated deck list */}
          <div className="mb-4 max-h-[280px] space-y-1.5 overflow-y-auto pr-1">
            {(!state || state.items.length === 0) ? (
              <p className="py-6 text-center text-xs italic text-ink-muted">
                Aún no has añadido cartas.
              </p>
            ) : (
              <AnimatePresence mode="popLayout" initial={false}>
                {state.items.map(({ carta, cantidad }) => (
                  <motion.div
                    key={carta.idCarta}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="flex items-center gap-2 rounded-lg border border-white/8 bg-elevated px-2.5 py-2 text-xs"
                  >
                    <span className="min-w-[24px] font-display font-extrabold tabular-nums text-rose-300">
                      x{cantidad}
                    </span>
                    <span className="flex-1 truncate text-ink" title={carta.nombreCarta}>
                      {carta.nombreCarta}
                    </span>
                    <button
                      type="button"
                      disabled={busyId === carta.idCarta}
                      onClick={() => handleRemove(carta.idCarta)}
                      aria-label={`Quitar ${carta.nombreCarta}`}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-danger/30 bg-danger/15 text-red-300 transition-colors hover:bg-danger hover:text-white"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === carta.idCarta || total >= 50 || cantidad >= 4}
                      onClick={() => handleAdd(carta.idCarta, false)}
                      aria-label={`Añadir ${carta.nombreCarta}`}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-emerald/30 bg-emerald/15 text-emerald-300 transition-colors hover:bg-emerald hover:text-emerald-950 disabled:opacity-40"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant={canSave ? 'success' : 'secondary'}
              className="w-full"
              disabled={!canSave}
              onClick={() => setSaveOpen(true)}
            >
              {canSave ? (
                <>
                  <Save className="h-4 w-4" /> Finalizar Mazo
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" /> Mazo Incompleto
                </>
              )}
            </Button>
            <Button type="button" variant="ghost" size="sm" className="w-full" onClick={handleClear}>
              <Trash2 className="h-3.5 w-3.5" /> Limpiar
            </Button>
          </div>
        </aside>

        {/* Main catalog */}
        <section>
          <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-surface p-4">
            <div className="relative min-w-[180px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filtrar en esta página..."
                className="w-full rounded-lg border border-white/14 bg-elevated py-2 pl-10 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent-hover focus:outline-none"
              />
            </div>

            {!state?.lider ? (
              <select
                value={colorFiltro}
                onChange={(e) => {
                  const val = e.target.value;
                  setColorFiltro(val);
                  setPage(1);
                }}
                aria-label="Filtrar Líder por color"
                className="rounded-lg border border-white/14 bg-elevated px-3.5 py-2 text-sm text-ink focus:border-accent-hover focus:outline-none"
              >
                <option value="">Todos los colores</option>
                {COLORES_LIDER.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={tipoFiltro}
                onChange={(e) => {
                  const val = e.target.value;
                  setTipoFiltro(val);
                  setPage(1);
                }}
                aria-label="Filtrar por tipo"
                className="rounded-lg border border-white/14 bg-elevated px-3.5 py-2 text-sm text-ink focus:border-accent-hover focus:outline-none"
              >
                <option value="">Todos los tipos</option>
                {TIPOS_CARTA.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="aspect-[5/7] animate-pulse rounded-xl bg-surface" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {filteredCatalog.map((c) => {
                const isLeader = c.tipo.toUpperCase() === 'LIDER';
                return (
                  <TcgCard3D key={c.idCarta} maxTilt={5} className="rounded-xl">
                    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-surface p-2.5">
                      <Badge variant={isLeader ? 'gold' : 'blue'} className="mb-2 self-start text-[10px]">
                        {c.tipo}
                      </Badge>
                      <TcgImage
                        src={c.imagen}
                        alt={c.nombreCarta}
                        aspectClassName="aspect-[5/7]"
                        className="rounded-lg"
                      />
                      <div className="mt-2 truncate font-display text-xs font-bold text-ink">
                        {c.nombreCarta}
                      </div>
                      <div className="mb-2 text-[11px] text-ink-muted">{c.idCarta}</div>
                      <Button
                        type="button"
                        variant={isLeader ? 'primary' : 'secondary'}
                        size="sm"
                        className="mt-auto w-full"
                        disabled={busyId === c.idCarta}
                        onClick={() => handleAdd(c.idCarta, isLeader)}
                      >
                        {busyId === c.idCarta ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : isLeader ? (
                          'Elegir Líder'
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" /> Añadir
                          </>
                        )}
                      </Button>
                    </div>
                  </TcgCard3D>
                );
              })}
            </div>
          )}

          {state && state.totalPaginas > 1 && (
            <div className="mt-7 flex items-center justify-center gap-3">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Anterior
              </Button>
              <span className="text-sm text-ink-muted">
                Página <strong className="text-ink">{state.paginaActual}</strong> de{' '}
                <strong className="text-ink">{state.totalPaginas}</strong>
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= state.totalPaginas}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
              </Button>
            </div>
          )}
        </section>
      </div>

      {/* Save Modal */}
      <AnimatePresence>
        {saveOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setSaveOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl border border-white/14 bg-elevated p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSaveOpen(false)}
                aria-label="Cerrar"
                className="absolute right-4 top-4 cursor-pointer rounded-full p-1.5 text-ink-muted hover:bg-white/10 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
              <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-extrabold text-ink">
                <Save className="h-5 w-5 text-emerald-400" /> Guardar Mazo
              </h2>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                    Nombre del mazo
                  </label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej: Zoro Aggro OP-09"
                    className="w-full rounded-lg border border-white/14 bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent-hover focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                    Descripción / Estrategia
                  </label>
                  <textarea
                    rows={3}
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Explica el plan de juego..."
                    className="w-full rounded-lg border border-white/14 bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent-hover focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                    Visibilidad
                  </label>
                  <select
                    value={visibilidad}
                    onChange={(e) =>
                      setVisibilidad(e.target.value as 'Público' | 'Privado' | 'Meta')
                    }
                    className="w-full rounded-lg border border-white/14 bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent-hover focus:outline-none"
                  >
                    <option value="Público">Público</option>
                    <option value="Privado">Privado</option>
                    {usuario?.rol?.toUpperCase() === 'SUPERADMIN' && (
                      <option value="Meta">Meta (Oficial)</option>
                    )}
                  </select>
                </div>
                {visibilidad === 'Meta' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-amber-300">
                      Winrate (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.1"
                      value={winrate}
                      onChange={(e) => setWinrate(e.target.value)}
                      className="w-32 rounded-lg border border-gold/40 bg-surface px-3.5 py-2 text-sm text-ink focus:outline-none"
                    />
                  </div>
                )}
                <Button type="submit" variant="success" size="lg" className="w-full" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Guardando…
                    </>
                  ) : (
                    'Guardar Mazo'
                  )}
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Non-blocking feedback toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            role="status"
            className={`fixed bottom-6 right-6 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-2xl ${
              toast.type === 'ok'
                ? 'border-emerald/40 bg-elevated text-emerald-200'
                : 'border-danger/40 bg-elevated text-red-200'
            }`}
          >
            {toast.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
