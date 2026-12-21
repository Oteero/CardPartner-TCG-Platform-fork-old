import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Heart,
  Layers,
  Loader2,
  ShoppingCart,
} from 'lucide-react';
import { apiToggleWishlist, fetchCartaById } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClasses } from '@/components/ui/Button';
import { TcgCard3D } from '@/components/tcg/TcgCard3D';
import { TcgImage } from '@/components/tcg/TcgImage';
import type { CartaDetailResponse } from '@/types/api';

function getColorGlow(color?: string | null): string {
  const c = (color ?? '').toUpperCase();
  if (c.includes('ROJO')) return 'rgba(225, 29, 72, 0.34)';
  if (c.includes('AZUL')) return 'rgba(56, 189, 248, 0.30)';
  if (c.includes('VERDE')) return 'rgba(16, 185, 129, 0.30)';
  if (c.includes('AMARILLO')) return 'rgba(245, 158, 11, 0.30)';
  if (c.includes('MORADO')) return 'rgba(168, 85, 247, 0.30)';
  return 'rgba(148, 163, 184, 0.24)';
}

export function CardDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [data, setData] = useState<CartaDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enWishlist, setEnWishlist] = useState(false);
  const [togglingWish, setTogglingWish] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetchCartaById(id)
      .then((res) => {
        if (active) {
          setData(res);
          setEnWishlist(Boolean(res.enWishlist));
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
  }, [id]);

  const handleToggleWishlist = async () => {
    if (!usuario) {
      navigate('/login', { state: { from: `/cartas/${id}` } });
      return;
    }
    if (!data) return;
    setTogglingWish(true);
    try {
      const res = await apiToggleWishlist(data.carta.idCarta);
      setEnWishlist(res.enWishlist);
    } finally {
      setTogglingWish(false);
    }
  };

  const handleCopyCode = async () => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.carta.idCarta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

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
  const glowColor = getColorGlow(carta.color);

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6">
      <Link to="/cartas" className={`${buttonClasses('ghost', 'sm')} mb-6`}>
        <ArrowLeft className="h-4 w-4" /> Volver al catálogo
      </Link>

      <div className="grid items-start gap-8 md:grid-cols-[minmax(260px,360px)_1fr]">
        {/* 3D Card Showcase with dynamic color-themed ambient glow */}
        <div className="relative mx-auto w-full max-w-[360px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 -z-10 rounded-full blur-3xl opacity-75"
            style={{ background: glowColor }}
          />
          <TcgCard3D maxTilt={7} className="rounded-2xl">
            <div className="overflow-hidden rounded-2xl border border-white/14 bg-surface/90 p-4 shadow-[0_24px_55px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-white/5 backdrop-blur-sm">
              <TcgImage src={carta.imagen} alt={carta.nombreCarta} aspectClassName="aspect-[5/7]" priority />
            </div>
          </TcgCard3D>
        </div>

        <div className="space-y-5">
          <div>
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <Badge variant="accent">{carta.idCarta}</Badge>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary transition-colors hover:border-white/25 hover:text-ink"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-300" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copiar código
                  </>
                )}
              </button>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {carta.nombreCarta}
            </h1>
          </div>

          <section className="rounded-2xl border border-white/10 bg-surface/90 p-6 ring-1 ring-inset ring-white/5">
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
                <div className="mt-1 font-display font-bold text-ink tabular-nums">{carta.coste}</div>
              </div>
              <div className="rounded-xl border border-white/8 bg-elevated p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-ink-muted">Poder</div>
                <div className="mt-1 font-display font-bold text-ink tabular-nums">{carta.poder}</div>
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

          <section className="rounded-2xl border border-white/10 bg-surface/90 p-6 ring-1 ring-inset ring-white/5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-muted">
                  Precio de Mercado (OPTCG API)
                </h2>
                <div className="mt-2 font-display text-3xl font-extrabold text-emerald-400 tabular-nums">
                  {priceText}
                </div>
              </div>

              <motion.div whileTap={{ scale: 0.94 }}>
                <Button
                  type="button"
                  variant={enWishlist ? 'primary' : 'secondary'}
                  size="md"
                  onClick={handleToggleWishlist}
                  disabled={togglingWish}
                >
                  {togglingWish ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Heart className={`h-4 w-4 ${enWishlist ? 'fill-white text-white' : ''}`} />
                  )}
                  {enWishlist ? 'En Wishlist' : 'Añadir a Wishlist'}
                </Button>
              </motion.div>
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
