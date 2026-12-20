import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Layers, ShoppingCart } from 'lucide-react';
import { fetchCartaById } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { TcgCard3D } from '@/components/tcg/TcgCard3D';
import { TcgImage } from '@/components/tcg/TcgImage';
import type { CartaDetailResponse } from '@/types/api';

export function CardDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState<CartaDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetchCartaById(id)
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
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1160px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[360px_1fr]">
          <div className="aspect-[5/7] animate-pulse rounded-2xl bg-surface" />
          <div className="space-y-4">
            <div className="h-10 w-2/3 animate-pulse rounded-lg bg-surface" />
            <div className="h-44 animate-pulse rounded-2xl bg-surface" />
            <div className="h-36 animate-pulse rounded-2xl bg-surface" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-white/10 bg-surface p-8">
          <p className="mb-4 text-ink-secondary">{error ?? 'Carta no encontrada.'}</p>
          <Link to="/cartas" className={buttonClasses('primary', 'md')}>
            <ArrowLeft className="h-4 w-4" /> Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const { carta } = data;
  const priceText = carta.precio > 0 ? `$${carta.precio.toFixed(2)}` : 'No disponible';
  const baseCode = carta.idCarta.split('_')[0];

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6">
      <Link to="/cartas" className={`${buttonClasses('ghost', 'sm')} mb-6`}>
        <ArrowLeft className="h-4 w-4" /> Volver al catálogo
      </Link>

      <div className="grid items-start gap-8 md:grid-cols-[minmax(260px,360px)_1fr]">
        <TcgCard3D maxTilt={7} className="mx-auto w-full max-w-[360px] rounded-2xl">
          <div className="overflow-hidden rounded-2xl border border-white/12 bg-surface p-4 shadow-[0_24px_55px_rgba(0,0,0,0.5)]">
            <TcgImage src={carta.imagen} alt={carta.nombreCarta} aspectClassName="aspect-[5/7]" priority />
          </div>
        </TcgCard3D>

        <div className="space-y-5">
          <div>
            <Badge variant="accent" className="mb-2.5">
              {carta.idCarta}
            </Badge>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {carta.nombreCarta}
            </h1>
          </div>

          <section className="rounded-2xl border border-white/10 bg-surface p-6">
            <h2 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-ink-muted">
              Información Técnica
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/8 bg-elevated p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-ink-muted">Color</div>
                <div className="mt-1 font-display font-bold text-ink">{carta.color ?? '—'}</div>
              </div>
              <div className="rounded-xl border border-white/8 bg-elevated p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-ink-muted">Tipo</div>
                <div className="mt-1 font-display font-bold text-ink">{carta.tipo}</div>
              </div>
              <div className="rounded-xl border border-white/8 bg-elevated p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-ink-muted">Coste</div>
                <div className="mt-1 font-display font-bold text-ink">{carta.coste}</div>
              </div>
              <div className="rounded-xl border border-white/8 bg-elevated p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-ink-muted">Poder</div>
                <div className="mt-1 font-display font-bold text-ink">{carta.poder}</div>
              </div>
              <div className="rounded-xl border border-white/8 bg-elevated p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-ink-muted">Atributo</div>
                <div className="mt-1 font-display font-bold text-ink">{carta.atributoCarta ?? '-'}</div>
              </div>
              <div className="rounded-xl border border-white/8 bg-elevated p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-ink-muted">Arquetipo</div>
                <div className="mt-1 truncate font-display text-sm font-bold text-ink">
                  {carta.arquetipo ?? '-'}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-surface p-6">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-muted">
              Precio de Mercado (OPTCG API)
            </h2>
            <div className="mt-2 font-display text-3xl font-extrabold text-emerald-400">
              {priceText}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/mazos/meta" className={buttonClasses('secondary', 'lg', 'flex-1 min-w-[160px]')}>
                <Layers className="h-4 w-4" /> Ver Mazos META
              </Link>
              <a
                href={`https://www.cardmarket.com/es/OnePiece/Products/Search?searchString=${encodeURIComponent(baseCode)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses('success', 'lg', 'flex-1 min-w-[160px]')}
              >
                <ShoppingCart className="h-4 w-4" /> CardMarket
              </a>
            </div>
          </section>

          <a
            href="https://asia-en.onepiece-cardgame.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-300 transition-colors hover:text-white"
          >
            <ExternalLink className="h-4 w-4" /> Ver en sitio oficial One Piece Card Game
          </a>
        </div>
      </div>
    </div>
  );
}
