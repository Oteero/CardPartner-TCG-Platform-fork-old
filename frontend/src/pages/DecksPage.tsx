import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Crown, Hammer, Search, Users } from 'lucide-react';
import { fetchMazos } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClasses } from '@/components/ui/Button';
import { TcgCard3D } from '@/components/tcg/TcgCard3D';
import { TcgImage } from '@/components/tcg/TcgImage';
import type { MazosListResponse } from '@/types/api';

const COLORES = ['Rojo', 'Verde', 'Azul', 'Amarillo', 'Morado', 'Negro'];

export function DecksPage({ tipo }: { tipo: 'comunidad' | 'oficial' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<MazosListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const nombre = searchParams.get('nombre') ?? '';
  const color = searchParams.get('color') ?? '';
  const [draftNombre, setDraftNombre] = useState(nombre);

  useEffect(() => {
    setDraftNombre(nombre);
  }, [nombre]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchMazos({ tipo_mazo: tipo, nombre, color })
      .then((res) => {
        if (active) setData(res);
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
  }, [tipo, nombre, color]);

  const applyFilters = (nextNombre: string, nextColor: string) => {
    const p = new URLSearchParams();
    if (nextNombre.trim()) p.set('nombre', nextNombre.trim());
    if (nextColor) p.set('color', nextColor);
    setSearchParams(p);
  };

  const isMeta = tipo === 'oficial';

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {isMeta ? 'Mazos META' : 'Mazos de la Comunidad'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {isMeta
              ? 'Los arquetipos más competitivos y con mejor winrate del formato oficial.'
              : 'Estrategias creadas, valoradas y compartidas por los jugadores.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/mazos"
            className={buttonClasses(!isMeta ? 'secondary' : 'ghost', 'sm')}
          >
            <Users className="h-3.5 w-3.5" /> Comunidad
          </Link>
          <Link
            to="/mazos/meta"
            className={buttonClasses(isMeta ? 'secondary' : 'ghost', 'sm')}
          >
            <Crown className="h-3.5 w-3.5" /> META
          </Link>
          <Link to="/deck-builder" className={buttonClasses('primary', 'sm')}>
            <Hammer className="h-3.5 w-3.5" /> Crear Mazo
          </Link>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters(draftNombre, color);
        }}
        className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-surface p-4"
      >
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={draftNombre}
            onChange={(e) => setDraftNombre(e.target.value)}
            placeholder={isMeta ? 'Buscar mazo oficial...' : 'Buscar por nombre o líder...'}
            className="w-full rounded-lg border border-white/14 bg-elevated py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-accent-hover focus:outline-none"
          />
        </div>
        <select
          value={color}
          onChange={(e) => applyFilters(draftNombre, e.target.value)}
          aria-label="Filtrar por color"
          className="rounded-lg border border-white/14 bg-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent-hover focus:outline-none"
        >
          <option value="">Todos los colores</option>
          {COLORES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <Button type="submit" variant="primary">
          <Search className="h-4 w-4" /> Buscar
        </Button>
      </form>

      {error && (
        <div className="mb-6 rounded-xl border border-danger/35 bg-danger/15 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-white/8 bg-surface">
                <div className="aspect-[4/5] animate-pulse bg-elevated" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-elevated" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-elevated" />
                </div>
              </div>
            ))
          : data && data.items.length > 0
            ? data.items.map((m) => (
                <TcgCard3D key={m.idMazo} className="rounded-2xl">
                  <Link
                    to={`/mazos/${m.idMazo}`}
                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface transition-colors duration-150 hover:border-accent/60"
                  >
                    <TcgImage
                      src={m.cartaLider?.imagen}
                      alt={m.cartaLider?.nombreCarta ?? m.nombreMazo}
                      aspectClassName="aspect-[4/5]"
                      fit="contain"
                      className="p-3"
                    />
                    <div className="flex flex-1 flex-col gap-1.5 border-t border-white/8 p-4">
                      <Badge variant={isMeta ? 'gold' : 'accent'} className="self-start">
                        {isMeta && m.winrate > 0
                          ? `Winrate ${m.winrate}%`
                          : m.cartaLider?.color ?? 'Varios'}
                      </Badge>
                      <h3 className="line-clamp-2 font-display text-[16px] font-bold leading-snug text-ink">
                        {m.nombreMazo}
                      </h3>
                      <p className="text-xs text-ink-muted">
                        <strong className="text-ink-secondary">Líder:</strong>{' '}
                        {m.cartaLider?.nombreCarta ?? 'Desconocido'}
                      </p>
                      {m.descripcion && (
                        <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{m.descripcion}</p>
                      )}
                      <div className="mt-auto flex items-center gap-2 border-t border-white/6 pt-2.5">
                        <img
                          src={m.usuarioCreador?.avatarUrl ?? `/CardPartner/AvatarServlet?id=${m.idUsuarioCreador}`}
                          alt={m.usuarioCreador?.apodoUsuario ?? `Creador #${m.idUsuarioCreador}`}
                          className="h-6 w-6 rounded-full border border-white/15 object-cover"
                          onError={(e) => {
                            e.currentTarget.src = '/CardPartner/img/default-avatar.png';
                          }}
                        />
                        <span className="truncate text-xs font-medium text-ink-secondary">
                          {m.usuarioCreador?.apodoUsuario ?? `Creador #${m.idUsuarioCreador}`}
                        </span>
                      </div>
                    </div>
                  </Link>
                </TcgCard3D>
              ))
            : (
                <div className="col-span-full rounded-2xl border border-dashed border-white/14 bg-surface p-12 text-center text-sm text-ink-muted">
                  No se han encontrado mazos con esos criterios.
                </div>
              )}
      </div>
    </div>
  );
}
