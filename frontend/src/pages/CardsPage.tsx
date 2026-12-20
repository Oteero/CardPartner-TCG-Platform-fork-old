import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpDown,
  Award,
  Brain,
  Crosshair,
  Crown,
  DollarSign,
  Hand,
  Layers,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sword,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { fetchCartas } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClasses } from '@/components/ui/Button';
import { TcgCard3D } from '@/components/tcg/TcgCard3D';
import { TcgImage } from '@/components/tcg/TcgImage';
import { EASE_OUT } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { CartasListResponse, ExpansionDto } from '@/types/api';

const COLOR_OPTIONS = [
  { value: 'Rojo', dot: 'bg-red-500', activeRing: 'border-red-500/70 bg-red-500/20 text-red-200' },
  { value: 'Verde', dot: 'bg-emerald-500', activeRing: 'border-emerald-500/70 bg-emerald-500/20 text-emerald-200' },
  { value: 'Azul', dot: 'bg-sky-500', activeRing: 'border-sky-500/70 bg-sky-500/20 text-sky-200' },
  { value: 'Amarillo', dot: 'bg-amber-400', activeRing: 'border-amber-400/70 bg-amber-400/20 text-amber-200' },
  { value: 'Morado', dot: 'bg-purple-500', activeRing: 'border-purple-500/70 bg-purple-500/20 text-purple-200' },
  { value: 'Negro', dot: 'bg-slate-600 ring-1 ring-white/30', activeRing: 'border-slate-400/70 bg-slate-500/25 text-slate-100' },
];

const TIPO_OPTIONS = [
  { value: 'LIDER', label: 'Líder', icon: Crown },
  { value: 'PERSONAJE', label: 'Personaje', icon: Users },
  { value: 'EVENTO', label: 'Evento', icon: Zap },
  { value: 'ESCENARIO', label: 'Escenario', icon: MapPin },
];

const ATRIBUTO_OPTIONS = [
  { value: 'Strike', label: 'Strike', icon: Hand },
  { value: 'Slash', label: 'Slash', icon: Sword },
  { value: 'Special', label: 'Special', icon: Sparkles },
  { value: 'Ranged', label: 'Ranged', icon: Crosshair },
  { value: 'Wisdom', label: 'Wisdom', icon: Brain },
];

const PRICE_PRESETS = [
  { label: 'Todos', min: '', max: '' },
  { label: '< $1', min: '0.01', max: '1' },
  { label: '$1 – $10', min: '1', max: '10' },
  { label: '$10 – $50', min: '10', max: '50' },
  { label: '$50 – $200', min: '50', max: '200' },
  { label: '> $200', min: '200', max: '' },
];

const SET_CATEGORIES = [
  { value: '', label: 'Todas' },
  { value: 'OP', label: 'Boosters OP' },
  { value: 'EB', label: 'Extra EB / PRB' },
  { value: 'ST', label: 'Starter ST' },
  { value: 'P', label: 'Promos P' },
];

const SORT_OPTIONS = [
  { value: 'id_asc', label: 'Código (A–Z)' },
  { value: 'precio_desc', label: 'Precio: mayor a menor' },
  { value: 'precio_asc', label: 'Precio: menor a mayor' },
  { value: 'poder_desc', label: 'Poder: mayor a menor' },
  { value: 'nombre_asc', label: 'Nombre (A–Z)' },
];

export function CardsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<CartasListResponse | null>(null);
  const [allExpansions, setAllExpansions] = useState<ExpansionDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const nombre = searchParams.get('nombre') ?? '';
  const color = searchParams.getAll('color');
  const tipo = searchParams.getAll('tipo');
  const atributo = searchParams.getAll('atributo');
  const expansion = searchParams.getAll('expansion');
  const categoria = searchParams.get('categoria') ?? '';
  const soloPromos = searchParams.get('soloPromos') === 'true';
  const soloAltArt = searchParams.get('soloAltArt') === 'true';
  const precioMin = searchParams.get('precioMin') ?? '';
  const precioMax = searchParams.get('precioMax') ?? '';
  const orden = searchParams.get('orden') ?? 'id_asc';
  const pagina = Number(searchParams.get('pagina') ?? '1') || 1;
  const size = Number(searchParams.get('size') ?? '24') || 24;

  const [draftNombre, setDraftNombre] = useState(nombre);
  const [draftMin, setDraftMin] = useState(precioMin);
  const [draftMax, setDraftMax] = useState(precioMax);

  useEffect(() => setDraftNombre(nombre), [nombre]);
  useEffect(() => setDraftMin(precioMin), [precioMin]);
  useEffect(() => setDraftMax(precioMax), [precioMax]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchCartas({
      nombre,
      color,
      tipo,
      atributo,
      expansion,
      categoria,
      soloPromos,
      soloAltArt,
      precioMin,
      precioMax,
      orden,
      pagina,
      size,
    })
      .then((res) => {
        if (!active) return;
        setData(res);
        if (res.expansionesDisponibles && res.expansionesDisponibles.length > 0) {
          setAllExpansions(res.expansionesDisponibles);
        }
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  const updateParams = (patch: {
    nombre?: string;
    color?: string[];
    tipo?: string[];
    atributo?: string[];
    expansion?: string[];
    categoria?: string;
    soloPromos?: boolean;
    soloAltArt?: boolean;
    precioMin?: string;
    precioMax?: string;
    orden?: string;
    pagina?: number;
    size?: number;
  }) => {
    const next = new URLSearchParams();
    const n = patch.nombre ?? nombre;
    const cs = patch.color ?? color;
    const ts = patch.tipo ?? tipo;
    const ats = patch.atributo ?? atributo;
    const exps = patch.expansion ?? expansion;
    const cat = patch.categoria ?? categoria;
    const sp = patch.soloPromos ?? soloPromos;
    const sa = patch.soloAltArt ?? soloAltArt;
    const pMin = patch.precioMin ?? precioMin;
    const pMax = patch.precioMax ?? precioMax;
    const ord = patch.orden ?? orden;
    const pg = patch.pagina ?? 1;
    const sz = patch.size ?? size;

    if (n.trim()) next.set('nombre', n.trim());
    cs.forEach((v) => next.append('color', v));
    ts.forEach((v) => next.append('tipo', v));
    ats.forEach((v) => next.append('atributo', v));
    exps.forEach((v) => next.append('expansion', v));
    if (cat) next.set('categoria', cat);
    if (sp) next.set('soloPromos', 'true');
    if (sa) next.set('soloAltArt', 'true');
    if (pMin) next.set('precioMin', pMin);
    if (pMax) next.set('precioMax', pMax);
    if (ord && ord !== 'id_asc') next.set('orden', ord);
    if (pg > 1) next.set('pagina', String(pg));
    if (sz !== 24) next.set('size', String(sz));
    setSearchParams(next);
  };

  const toggleMulti = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const clearAll = () => {
    setDraftNombre('');
    setDraftMin('');
    setDraftMax('');
    setSearchParams(new URLSearchParams());
  };

  const visibleExpansions = useMemo(() => {
    if (!categoria) return allExpansions;
    return allExpansions.filter((e) => {
      if (categoria === 'OP') return e.codigo.startsWith('OP');
      if (categoria === 'EB') return e.codigo.startsWith('EB') || e.codigo.startsWith('PRB');
      if (categoria === 'ST') return e.codigo.startsWith('ST');
      if (categoria === 'P') return e.codigo === 'P';
      return true;
    });
  }, [allExpansions, categoria]);

  const activeAdvancedCount =
    tipo.length +
    atributo.length +
    expansion.length +
    (categoria ? 1 : 0) +
    (precioMin || precioMax ? 1 : 0);

  const hasAnyFilter =
    Boolean(nombre) ||
    color.length > 0 ||
    soloPromos ||
    soloAltArt ||
    activeAdvancedCount > 0;

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Catálogo de Cartas
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Filtra por color, expansión, precio, cartas promo o artes alternativos.
          </p>
        </div>
        <p className="text-sm text-ink-muted">
          {data ? (
            <>
              <strong className="font-display text-ink tabular-nums">
                {data.totalRegistros.toLocaleString('es-ES')}
              </strong>{' '}
              cartas encontradas
            </>
          ) : (
            'Cargando…'
          )}
        </p>
      </div>

      {/* Filter Card */}
      <div className="mb-5 rounded-2xl border border-white/10 bg-surface p-4 shadow-[0_12px_32px_rgba(0,0,0,0.3)] sm:p-5">
        {/* Row 1: Search + Sort + Size + Advanced toggle */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({ nombre: draftNombre, pagina: 1 });
          }}
          className="flex flex-wrap items-center gap-2.5"
        >
          <div className="relative min-w-[210px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={draftNombre}
              onChange={(e) => setDraftNombre(e.target.value)}
              placeholder="Buscar por nombre, código (OP09-093) o arquetipo..."
              className="w-full rounded-xl border border-white/14 bg-elevated py-2.5 pl-10 pr-9 text-sm text-ink placeholder:text-ink-muted focus:border-accent-hover focus:outline-none focus:ring-2 focus:ring-accent/25"
            />
            {draftNombre && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => {
                  setDraftNombre('');
                  if (nombre) updateParams({ nombre: '', pagina: 1 });
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-ink-muted" />
            <select
              value={orden}
              onChange={(e) => updateParams({ orden: e.target.value, pagina: 1 })}
              aria-label="Ordenar por"
              className="rounded-xl border border-white/14 bg-elevated py-2.5 pl-8 pr-3 text-sm text-ink focus:border-accent-hover focus:outline-none"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <select
            value={size}
            onChange={(e) => updateParams({ size: Number(e.target.value), pagina: 1 })}
            aria-label="Cartas por página"
            className="rounded-xl border border-white/14 bg-elevated px-3 py-2.5 text-sm text-ink focus:border-accent-hover focus:outline-none"
          >
            <option value={24}>24 / pág.</option>
            <option value={48}>48 / pág.</option>
            <option value={96}>96 / pág.</option>
          </select>

          <Button type="submit" variant="primary">
            <Search className="h-4 w-4" /> Buscar
          </Button>
          <Button
            type="button"
            variant={filtersOpen || activeAdvancedCount > 0 ? 'secondary' : 'ghost'}
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filtros avanzados
            {activeAdvancedCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 font-display text-[10px] font-extrabold text-white">
                {activeAdvancedCount}
              </span>
            )}
          </Button>
        </form>

        {/* Row 2: Visual Quick Filters (Colors + Promos + Alt Art) */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/8 pt-4">
          <span className="mr-1 font-display text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            Color:
          </span>
          {COLOR_OPTIONS.map((c) => {
            const selected = color.includes(c.value);
            return (
              <button
                key={c.value}
                type="button"
                onClick={() => updateParams({ color: toggleMulti(color, c.value), pagina: 1 })}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.96]',
                  selected
                    ? c.activeRing
                    : 'border-white/12 bg-elevated text-ink-secondary hover:border-white/25 hover:text-ink',
                )}
              >
                <span className={cn('h-2.5 w-2.5 rounded-full', c.dot)} />
                {c.value}
              </button>
            );
          })}

          <span className="mx-1 hidden h-5 w-px bg-white/12 sm:inline-block" />

          <button
            type="button"
            onClick={() => updateParams({ soloPromos: !soloPromos, pagina: 1 })}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.96]',
              soloPromos
                ? 'border-gold/70 bg-gold/20 text-amber-200'
                : 'border-white/12 bg-elevated text-ink-secondary hover:border-gold/40 hover:text-amber-200',
            )}
          >
            <Award className="h-3.5 w-3.5" /> Solo Promos
          </button>

          <button
            type="button"
            onClick={() => updateParams({ soloAltArt: !soloAltArt, pagina: 1 })}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.96]',
              soloAltArt
                ? 'border-accent/70 bg-accent/20 text-rose-200'
                : 'border-white/12 bg-elevated text-ink-secondary hover:border-accent/40 hover:text-rose-200',
            )}
          >
            <Sparkles className="h-3.5 w-3.5" /> Artes Alt.
          </button>
        </div>

        {/* Expandable Visual Advanced Panel */}
        <AnimatePresence initial={false}>
          {filtersOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="mt-4 grid gap-5 border-t border-white/10 pt-5 lg:grid-cols-12"
            >
              {/* Price Filter */}
              <div className="rounded-xl border border-white/8 bg-elevated/70 p-4 lg:col-span-4">
                <div className="mb-3 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <DollarSign className="h-4 w-4" /> Precio de Mercado (USD)
                </div>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {PRICE_PRESETS.map((preset) => {
                    const active = precioMin === preset.min && precioMax === preset.max;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setDraftMin(preset.min);
                          setDraftMax(preset.max);
                          updateParams({
                            precioMin: preset.min,
                            precioMax: preset.max,
                            pagina: 1,
                          });
                        }}
                        className={cn(
                          'cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors',
                          active
                            ? 'border-emerald/70 bg-emerald/20 text-emerald-200'
                            : 'border-white/10 bg-surface text-ink-secondary hover:border-white/25',
                        )}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={draftMin}
                    onChange={(e) => setDraftMin(e.target.value)}
                    placeholder="Mín $"
                    className="w-full rounded-lg border border-white/12 bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:border-emerald focus:outline-none"
                  />
                  <span className="text-ink-muted">–</span>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={draftMax}
                    onChange={(e) => setDraftMax(e.target.value)}
                    placeholder="Máx $"
                    className="w-full rounded-lg border border-white/12 bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:border-emerald focus:outline-none"
                  />
                  <Button
                    type="button"
                    variant="success"
                    size="sm"
                    onClick={() =>
                      updateParams({ precioMin: draftMin, precioMax: draftMax, pagina: 1 })
                    }
                  >
                    OK
                  </Button>
                </div>
              </div>

              {/* Tipo & Atributo */}
              <div className="space-y-4 rounded-xl border border-white/8 bg-elevated/70 p-4 lg:col-span-4">
                <div>
                  <div className="mb-2.5 font-display text-xs font-bold uppercase tracking-wider text-sky-300">
                    Tipo de Carta
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {TIPO_OPTIONS.map(({ value, label, icon: Icon }) => {
                      const selected = tipo.includes(value);
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => updateParams({ tipo: toggleMulti(tipo, value), pagina: 1 })}
                          className={cn(
                            'flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors',
                            selected
                              ? 'border-sky-accent/70 bg-sky-accent/20 text-sky-200'
                              : 'border-white/10 bg-surface text-ink-secondary hover:border-white/25',
                          )}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2.5 font-display text-xs font-bold uppercase tracking-wider text-amber-300">
                    Atributo
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ATRIBUTO_OPTIONS.map(({ value, label, icon: Icon }) => {
                      const selected = atributo.includes(value);
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() =>
                            updateParams({ atributo: toggleMulti(atributo, value), pagina: 1 })
                          }
                          className={cn(
                            'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                            selected
                              ? 'border-gold/70 bg-gold/20 text-amber-200'
                              : 'border-white/10 bg-surface text-ink-secondary hover:border-white/25',
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Expansions / Sets */}
              <div className="rounded-xl border border-white/8 bg-elevated/70 p-4 lg:col-span-4">
                <div className="mb-3 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-rose-300">
                  <Layers className="h-4 w-4" /> Expansión / Set
                </div>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {SET_CATEGORIES.map((cat) => (
                    <button
                      key={cat.label}
                      type="button"
                      onClick={() => updateParams({ categoria: cat.value, expansion: [], pagina: 1 })}
                      className={cn(
                        'cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors',
                        categoria === cat.value
                          ? 'border-accent/70 bg-accent/20 text-rose-200'
                          : 'border-white/10 bg-surface text-ink-secondary hover:border-white/25',
                      )}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
                <div className="grid max-h-[144px] grid-cols-3 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-4 lg:grid-cols-3">
                  {visibleExpansions.map((exp) => {
                    const selected = expansion.includes(exp.codigo);
                    return (
                      <button
                        key={exp.codigo}
                        type="button"
                        onClick={() =>
                          updateParams({ expansion: toggleMulti(expansion, exp.codigo), pagina: 1 })
                        }
                        className={cn(
                          'flex cursor-pointer items-center justify-between gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors',
                          selected
                            ? 'border-accent/70 bg-accent/20 text-rose-200'
                            : 'border-white/10 bg-surface text-ink-secondary hover:border-white/25',
                        )}
                      >
                        <span>{exp.codigo}</span>
                        <span className="text-[10px] text-ink-muted tabular-nums">{exp.total}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filter Chips */}
        {hasAnyFilter && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/8 pt-3">
            {nombre && (
              <button
                type="button"
                onClick={() => {
                  setDraftNombre('');
                  updateParams({ nombre: '', pagina: 1 });
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs text-ink hover:bg-white/15"
              >
                "{nombre}" <X className="h-3 w-3" />
              </button>
            )}
            {color.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => updateParams({ color: color.filter((v) => v !== c), pagina: 1 })}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs text-ink hover:bg-white/15"
              >
                {c} <X className="h-3 w-3" />
              </button>
            ))}
            {tipo.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => updateParams({ tipo: tipo.filter((v) => v !== t), pagina: 1 })}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-sky-accent/20 px-2.5 py-1 text-xs text-sky-200 hover:bg-sky-accent/30"
              >
                {t} <X className="h-3 w-3" />
              </button>
            ))}
            {atributo.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() =>
                  updateParams({ atributo: atributo.filter((v) => v !== a), pagina: 1 })
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-gold/20 px-2.5 py-1 text-xs text-amber-200 hover:bg-gold/30"
              >
                {a} <X className="h-3 w-3" />
              </button>
            ))}
            {categoria && (
              <button
                type="button"
                onClick={() => updateParams({ categoria: '', pagina: 1 })}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-accent/20 px-2.5 py-1 text-xs text-rose-200 hover:bg-accent/30"
              >
                Set: {categoria} <X className="h-3 w-3" />
              </button>
            )}
            {expansion.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() =>
                  updateParams({ expansion: expansion.filter((v) => v !== e), pagina: 1 })
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-accent/20 px-2.5 py-1 text-xs text-rose-200 hover:bg-accent/30"
              >
                {e} <X className="h-3 w-3" />
              </button>
            ))}
            {soloPromos && (
              <button
                type="button"
                onClick={() => updateParams({ soloPromos: false, pagina: 1 })}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-gold/20 px-2.5 py-1 text-xs text-amber-200 hover:bg-gold/30"
              >
                Promo <X className="h-3 w-3" />
              </button>
            )}
            {soloAltArt && (
              <button
                type="button"
                onClick={() => updateParams({ soloAltArt: false, pagina: 1 })}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-accent/20 px-2.5 py-1 text-xs text-rose-200 hover:bg-accent/30"
              >
                Arte Alt. <X className="h-3 w-3" />
              </button>
            )}
            {(precioMin || precioMax) && (
              <button
                type="button"
                onClick={() => {
                  setDraftMin('');
                  setDraftMax('');
                  updateParams({ precioMin: '', precioMax: '', pagina: 1 });
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald/20 px-2.5 py-1 text-xs text-emerald-200 hover:bg-emerald/30"
              >
                Precio: {precioMin || '0'}$ – {precioMax || '∞'}$ <X className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={clearAll}
              className="ml-auto cursor-pointer text-xs font-semibold text-rose-300 hover:text-white"
            >
              Limpiar todo
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-danger/35 bg-danger/15 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {loading
          ? Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-white/8 bg-surface">
                <div className="aspect-[5/7] animate-pulse bg-elevated" />
                <div className="space-y-2 p-3">
                  <div className="h-3.5 w-3/4 animate-pulse rounded bg-elevated" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-elevated" />
                </div>
              </div>
            ))
          : data && data.items.length > 0
            ? data.items.map((c) => {
                const isPromo = c.idCarta.startsWith('P-');
                const isAlt = c.idCarta.includes('_p');
                return (
                  <TcgCard3D key={c.idCarta} className="rounded-xl">
                    <Link
                      to={`/cartas/${encodeURIComponent(c.idCarta)}`}
                      className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-surface transition-colors duration-150 hover:border-accent/60"
                    >
                      <div className="relative">
                        <TcgImage
                          src={c.imagen}
                          alt={c.nombreCarta}
                          aspectClassName="aspect-[5/7]"
                          fit="contain"
                          className="p-2"
                        />
                        {c.precio > 0 && (
                          <span className="absolute bottom-2 right-2 rounded-md border border-emerald/40 bg-base/90 px-1.5 py-0.5 font-display text-[10px] font-bold tabular-nums text-emerald-300 backdrop-blur-sm">
                            ${c.precio.toFixed(2)}
                          </span>
                        )}
                        {(isPromo || isAlt) && (
                          <span
                            className={cn(
                              'absolute left-2 top-2 rounded-md border px-1.5 py-0.5 font-display text-[9px] font-extrabold uppercase tracking-wider backdrop-blur-sm',
                              isPromo
                                ? 'border-gold/50 bg-gold/25 text-amber-200'
                                : 'border-accent/50 bg-accent/25 text-rose-200',
                            )}
                          >
                            {isPromo ? 'PROMO' : 'ALT'}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col gap-1 border-t border-white/8 p-3">
                        <h3 className="line-clamp-2 font-display text-xs font-bold leading-snug text-ink">
                          {c.nombreCarta}
                        </h3>
                        <div className="mt-auto flex flex-wrap items-center gap-1 pt-1">
                          <span className="text-[11px] text-ink-muted">{c.idCarta}</span>
                          {c.color && (
                            <Badge variant="neutral" className="px-1.5 py-0.5 text-[9px]">
                              {c.color}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Link>
                  </TcgCard3D>
                );
              })
            : (
                <div className="col-span-full rounded-2xl border border-dashed border-white/14 bg-surface p-12 text-center text-sm text-ink-muted">
                  No se encontraron cartas con los filtros seleccionados.
                </div>
              )}
      </div>

      {/* Pagination */}
      {data && data.totalPaginas > 1 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={pagina <= 1}
            onClick={() => updateParams({ pagina: pagina - 1 })}
            className={buttonClasses('secondary', 'sm')}
          >
            Anterior
          </button>
          <span className="px-3 text-sm text-ink-muted">
            Página <strong className="text-ink">{data.paginaActual}</strong> de{' '}
            <strong className="text-ink">{data.totalPaginas}</strong>
          </span>
          <button
            type="button"
            disabled={pagina >= data.totalPaginas}
            onClick={() => updateParams({ pagina: pagina + 1 })}
            className={buttonClasses('secondary', 'sm')}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
