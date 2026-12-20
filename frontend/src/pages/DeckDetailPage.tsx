import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bot, Languages, Loader2, ShoppingCart, Star } from 'lucide-react';
import { fetchMazoById } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClasses } from '@/components/ui/Button';
import { TcgCard3D } from '@/components/tcg/TcgCard3D';
import { TcgImage } from '@/components/tcg/TcgImage';
import type { MazoDetailResponse } from '@/types/api';

export function DeckDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState<MazoDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [translatingDeck, setTranslatingDeck] = useState(false);
  const [translatingComId, setTranslatingComId] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetchMazoById(id)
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

  const handleTranslateDeck = async () => {
    if (!id) return;
    setTranslatingDeck(true);
    try {
      const res = await fetchMazoById(id, { traducirMazo: true });
      setData(res);
    } finally {
      setTranslatingDeck(false);
    }
  };

  const handleTranslateComment = async (comId: number) => {
    if (!id) return;
    setTranslatingComId(comId);
    try {
      const res = await fetchMazoById(id, { traducirCom: comId });
      setData(res);
    } finally {
      setTranslatingComId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
        <div className="h-72 animate-pulse rounded-3xl bg-surface" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-white/10 bg-surface p-8">
          <p className="mb-4 text-ink-secondary">{error ?? 'Mazo no encontrado.'}</p>
          <Link to="/mazos" className={buttonClasses('primary', 'md')}>
            <ArrowLeft className="h-4 w-4" /> Volver a mazos
          </Link>
        </div>
      </div>
    );
  }

  const { mazo, cartas, comentarios, notaMedia, totalVotos } = data;
  const deckCards = cartas.filter((c) => c.idCarta !== mazo.idCartaLider);

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
      <Link to="/mazos" className={`${buttonClasses('ghost', 'sm')} mb-6`}>
        <ArrowLeft className="h-4 w-4" /> Volver a mazos
      </Link>

      <section className="mb-10 grid items-start gap-8 rounded-3xl border border-white/10 bg-surface p-6 shadow-[0_14px_38px_rgba(0,0,0,0.35)] md:grid-cols-[240px_1fr] md:p-8">
        <div className="mx-auto w-full max-w-[240px]">
          <TcgCard3D maxTilt={6} className="rounded-2xl">
            <div className="overflow-hidden rounded-2xl border border-white/14 bg-elevated p-2">
              <TcgImage
                src={mazo.cartaLider?.imagen}
                alt={mazo.cartaLider?.nombreCarta ?? mazo.nombreMazo}
                aspectClassName="aspect-[5/7]"
                priority
              />
            </div>
          </TcgCard3D>
          <p className="mt-2.5 text-center text-xs text-ink-muted">
            {mazo.cartaLider?.nombreCarta ?? mazo.idCartaLider}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant={mazo.esPublico ? 'emerald' : 'accent'}>
              {mazo.esPublico ? 'Público' : 'Privado'}
            </Badge>
            {mazo.esOficial && <Badge variant="gold">META</Badge>}
            {mazo.cartaLider?.color && <Badge variant="blue">{mazo.cartaLider.color}</Badge>}
          </div>

          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {mazo.nombreMazo}
          </h1>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-elevated px-2.5 py-1 pr-3.5 text-xs">
            <img
              src={mazo.usuarioCreador?.avatarUrl ?? `/CardPartner/AvatarServlet?id=${mazo.idUsuarioCreador}`}
              alt={mazo.usuarioCreador?.apodoUsuario ?? `Creador #${mazo.idUsuarioCreador}`}
              className="h-6 w-6 rounded-full border border-white/15 object-cover"
              onError={(e) => {
                e.currentTarget.src = '/CardPartner/img/default-avatar.png';
              }}
            />
            <span className="text-ink-muted">Creado por</span>
            <strong className="font-semibold text-ink">
              {mazo.usuarioCreador?.apodoUsuario ?? `Creador #${mazo.idUsuarioCreador}`}
            </strong>
          </div>
          <p className="text-ink-secondary">{mazo.descripcion ?? 'Sin descripción.'}</p>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleTranslateDeck}
            disabled={translatingDeck}
          >
            {translatingDeck ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Languages className="h-4 w-4 text-accent-hover" />
            )}
            Traducir estrategia al inglés (IA)
          </Button>

          {data.traduccionMazo && (
            <div className="rounded-xl border border-accent/30 border-l-4 border-l-accent-hover bg-accent/10 p-4 text-sm text-ink">
              <div className="mb-1 flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-rose-300">
                <Bot className="h-4 w-4" /> Traducción IA
              </div>
              {data.traduccionMazo}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-elevated px-4 py-3">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 fill-gold text-gold" />
              <span className="font-display text-lg font-extrabold text-ink">
                {notaMedia.toFixed(1)}
              </span>
              <span className="text-xs text-ink-muted">({totalVotos} votos)</span>
            </div>
            <a
              href="https://www.cardmarket.com/es/OnePiece"
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('success', 'sm')}
            >
              <ShoppingCart className="h-4 w-4" /> Comprar Cartas
            </a>
          </div>
        </div>
      </section>

      <h2 className="mb-4 font-display text-xl font-extrabold text-ink">
        Lista de Cartas ({deckCards.reduce((sum, c) => sum + c.cantidad, 0)})
      </h2>
      <div className="mb-12 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
        {deckCards.map((cc) => (
          <Link
            key={cc.idCarta}
            to={`/cartas/${encodeURIComponent(cc.idCarta)}`}
            className="group relative overflow-hidden rounded-xl border border-white/10 bg-surface p-1.5 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-accent/60"
            title={cc.carta?.nombreCarta ?? cc.idCarta}
          >
            <TcgImage
              src={cc.carta?.imagen}
              alt={cc.carta?.nombreCarta ?? cc.idCarta}
              aspectClassName="aspect-[5/7]"
            />
            <span className="absolute bottom-2.5 right-2.5 rounded-full bg-accent px-2 py-0.5 font-display text-[11px] font-extrabold text-white shadow">
              x{cc.cantidad}
            </span>
          </Link>
        ))}
      </div>

      <section className="rounded-3xl border border-white/10 bg-surface p-6 md:p-8">
        <h2 className="mb-4 font-display text-xl font-extrabold text-ink">
          Comentarios ({comentarios.length})
        </h2>
        {comentarios.length === 0 ? (
          <p className="text-sm text-ink-muted">Aún no hay comentarios en este mazo.</p>
        ) : (
          <div className="space-y-3">
            {comentarios.map((com) => (
              <article
                key={com.idComentario}
                className="rounded-xl border border-white/8 bg-elevated p-4"
              >
                <div className="mb-2 flex items-center gap-2.5">
                  <img
                    src={com.usuarioAutor?.avatarUrl ?? '/CardPartner/img/default-avatar.png'}
                    alt={com.usuarioAutor?.apodoUsuario ?? 'Usuario'}
                    className="h-8 w-8 rounded-full border border-white/15 object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/CardPartner/img/default-avatar.png';
                    }}
                  />
                  <strong className="mr-auto text-sm font-semibold text-ink">
                    {com.usuarioAutor?.apodoUsuario ?? 'Usuario'}
                  </strong>
                  <span className="text-xs text-ink-muted">
                    {com.fechaCreacion ? com.fechaCreacion.slice(0, 10) : ''}
                  </span>
                </div>
                <p className="text-sm text-ink-secondary">{com.contenido}</p>
                <button
                  type="button"
                  onClick={() => handleTranslateComment(com.idComentario)}
                  disabled={translatingComId === com.idComentario}
                  className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-rose-300 transition-colors hover:text-white"
                >
                  {translatingComId === com.idComentario ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Languages className="h-3.5 w-3.5" />
                  )}
                  Traducir con IA
                </button>
                {data.idComentarioTraducido === com.idComentario && data.traduccionComentario && (
                  <div className="mt-2.5 rounded-lg border border-accent/25 bg-accent/10 p-3 text-xs text-ink">
                    {data.traduccionComentario}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
