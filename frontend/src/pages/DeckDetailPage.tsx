import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BarChart3,
  Bookmark,
  Bot,
  Check,
  Coins,
  Copy,
  Gamepad2,
  Languages,
  Loader2,
  Send,
  ShoppingCart,
  Star,
  Trash2,
} from 'lucide-react';
import {
  apiBorrarComentario,
  apiCrearComentario,
  apiToggleFavorito,
  apiValorarMazo,
  fetchMazoById,
} from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClasses } from '@/components/ui/Button';
import { TcgCard3D } from '@/components/tcg/TcgCard3D';
import { TcgImage } from '@/components/tcg/TcgImage';
import { EASE_OUT } from '@/lib/motion';
import type { MazoDetailResponse } from '@/types/api';

export function DeckDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [data, setData] = useState<MazoDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [translatingDeck, setTranslatingDeck] = useState(false);
  const [translatingComId, setTranslatingComId] = useState<number | null>(null);

  const [hoverStar, setHoverStar] = useState<number>(0);
  const [voting, setVoting] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [socialError, setSocialError] = useState<string | null>(null);
  const [copiedSim, setCopiedSim] = useState(false);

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

  const deckCards = useMemo(() => {
    if (!data) return [];
    return data.cartas.filter((c) => c.idCarta !== data.mazo.idCartaLider);
  }, [data]);

  const analytics = useMemo(() => {
    const costBuckets = Array.from({ length: 11 }, (_, i) => ({ cost: i, count: 0 }));
    let personajes = 0;
    let eventos = 0;
    let escenarios = 0;
    let estimatedTotal = 0;

    for (const cc of deckCards) {
      const qty = cc.cantidad;
      const cost = Math.min(10, Math.max(0, cc.carta?.coste ?? 0));
      costBuckets[cost].count += qty;

      const t = (cc.carta?.tipo ?? '').toUpperCase();
      if (t === 'PERSONAJE') personajes += qty;
      else if (t === 'EVENTO') eventos += qty;
      else if (t === 'ESCENARIO') escenarios += qty;

      if (cc.carta?.precio && cc.carta.precio > 0) {
        estimatedTotal += qty * cc.carta.precio;
      }
    }

    const maxCount = Math.max(1, ...costBuckets.map((b) => b.count));
    return {
      costBuckets,
      maxCount,
      personajes,
      eventos,
      escenarios,
      estimatedTotal: data?.precioEstimado ?? estimatedTotal,
    };
  }, [deckCards, data?.precioEstimado]);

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

  const handleCopyOptcgSim = async () => {
    if (!data) return;
    const lines = [`1x${data.mazo.idCartaLider.split('_')[0]}`];
    for (const cc of deckCards) {
      lines.push(`${cc.cantidad}x${cc.idCarta.split('_')[0]}`);
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSim(true);
      window.setTimeout(() => setCopiedSim(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleToggleFav = async () => {
    if (!usuario) {
      navigate('/login', { state: { from: `/mazos/${id}` } });
      return;
    }
    if (!data) return;
    setFavLoading(true);
    setSocialError(null);
    try {
      const res = await apiToggleFavorito(data.mazo.idMazo);
      setData((prev) => (prev ? { ...prev, enFavoritos: res.enFavoritos } : prev));
    } catch (err) {
      setSocialError(err instanceof Error ? err.message : 'No se pudo actualizar favoritos.');
    } finally {
      setFavLoading(false);
    }
  };

  const handleVote = async (stars: number) => {
    if (!usuario) {
      navigate('/login', { state: { from: `/mazos/${id}` } });
      return;
    }
    if (!data) return;
    setVoting(true);
    setSocialError(null);
    try {
      const res = await apiValorarMazo(data.mazo.idMazo, stars);
      setData((prev) =>
        prev
          ? {
              ...prev,
              notaMedia: res.notaMedia,
              totalVotos: res.totalVotos,
              miVoto: res.miVoto,
            }
          : prev,
      );
    } catch (err) {
      setSocialError(err instanceof Error ? err.message : 'No se pudo guardar tu voto.');
    } finally {
      setVoting(false);
    }
  };

  const handlePostComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!usuario) {
      navigate('/login', { state: { from: `/mazos/${id}` } });
      return;
    }
    if (!data || !newComment.trim()) return;
    setPostingComment(true);
    setSocialError(null);
    try {
      const res = await apiCrearComentario(data.mazo.idMazo, newComment.trim());
      setData((prev) => (prev ? { ...prev, comentarios: res.comentarios } : prev));
      setNewComment('');
    } catch (err) {
      setSocialError(err instanceof Error ? err.message : 'No se pudo publicar el comentario.');
    } finally {
      setPostingComment(false);
    }
  };

  const handleDeleteComment = async (idComentario: number) => {
    if (!data) return;
    setDeletingId(idComentario);
    setSocialError(null);
    try {
      const res = await apiBorrarComentario(idComentario, data.mazo.idMazo);
      setData((prev) => (prev ? { ...prev, comentarios: res.comentarios } : prev));
    } catch (err) {
      setSocialError(err instanceof Error ? err.message : 'No se pudo eliminar el comentario.');
    } finally {
      setDeletingId(null);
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

  const { mazo, comentarios, notaMedia, totalVotos, miVoto, enFavoritos } = data;
  const activeStars = hoverStar || Math.round(miVoto ?? 0);
  const canModerate =
    usuario?.rol === 'SUPERADMIN' || usuario?.rol === 'MODERADOR';

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
      <Link to="/mazos" className={`${buttonClasses('ghost', 'sm')} mb-6`}>
        <ArrowLeft className="h-4 w-4" /> Volver a mazos
      </Link>

      {/* Deck Hero */}
      <section className="mb-8 grid items-start gap-8 rounded-3xl border border-white/10 bg-surface/90 p-6 shadow-[0_14px_38px_rgba(0,0,0,0.35)] ring-1 ring-inset ring-white/5 md:grid-cols-[240px_1fr] md:p-8">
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant={mazo.esPublico ? 'emerald' : 'accent'}>
                {mazo.esPublico ? 'Público' : 'Privado'}
              </Badge>
              {mazo.esOficial && <Badge variant="gold">META</Badge>}
              {mazo.cartaLider?.color && <Badge variant="blue">{mazo.cartaLider.color}</Badge>}
            </div>

            <motion.div whileTap={{ scale: 0.94 }}>
              <Button
                type="button"
                variant={enFavoritos ? 'primary' : 'secondary'}
                size="sm"
                onClick={handleToggleFav}
                disabled={favLoading}
              >
                {favLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Bookmark className={`h-4 w-4 ${enFavoritos ? 'fill-white' : ''}`} />
                )}
                {enFavoritos ? 'Guardado' : 'Guardar mazo'}
              </Button>
            </motion.div>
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

          {/* Interactive Rating + Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-elevated px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Star className="h-5 w-5 fill-gold text-gold" />
                <span className="font-display text-lg font-extrabold text-ink tabular-nums">
                  {notaMedia.toFixed(1)}
                </span>
                <span className="text-xs text-ink-muted">({totalVotos} votos)</span>
              </div>
              <div
                className="flex items-center gap-1 border-l border-white/10 pl-3"
                onMouseLeave={() => setHoverStar(0)}
                aria-label="Valorar mazo"
              >
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={voting}
                    onMouseEnter={() => setHoverStar(s)}
                    onClick={() => handleVote(s)}
                    title={`Votar ${s} estrellas`}
                    className="cursor-pointer p-0.5 transition-transform hover:scale-110 disabled:opacity-50"
                  >
                    <Star
                      className={`h-4 w-4 transition-colors ${
                        s <= activeStars
                          ? 'fill-gold text-gold'
                          : 'text-ink-muted hover:text-gold/70'
                      }`}
                    />
                  </button>
                ))}
                {miVoto ? (
                  <span className="ml-1 text-[11px] font-semibold text-amber-300">
                    Tu voto: {miVoto.toFixed(0)}
                  </span>
                ) : (
                  <span className="ml-1 text-[11px] text-ink-muted">Votar</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to={`/simulador?mazo=${mazo.idMazo}`}
                className={buttonClasses('secondary', 'sm')}
              >
                <Gamepad2 className="h-4 w-4 text-sky-300" /> Probar en Simulador
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleCopyOptcgSim}
              >
                {copiedSim ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-300" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" /> Exportar OPTCGSim
                  </>
                )}
              </Button>
              <a
                href="https://www.cardmarket.com/es/OnePiece"
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses('success', 'sm')}
              >
                <ShoppingCart className="h-4 w-4" /> Comprar
              </a>
            </div>
          </div>

          {socialError && (
            <p className="text-xs font-medium text-red-300">{socialError}</p>
          )}
        </div>
      </section>

      {/* Deck Analytics: Cost Curve + Type Breakdown + Estimated Value */}
      <section className="mb-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-surface/90 p-5 ring-1 ring-inset ring-white/5 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-ink">
              <BarChart3 className="h-4 w-4 text-accent-hover" /> Curva de Coste DON!!
            </h2>
            <span className="text-xs text-ink-muted">
              {deckCards.reduce((sum, c) => sum + c.cantidad, 0)} cartas
            </span>
          </div>
          <div className="grid h-36 grid-cols-11 items-end gap-2 pt-4">
            {analytics.costBuckets.map((b) => {
              const pct = Math.round((b.count / analytics.maxCount) * 100);
              return (
                <div key={b.cost} className="flex h-full flex-col items-center justify-end gap-1">
                  <span className="text-[10px] font-bold text-ink-secondary tabular-nums">
                    {b.count > 0 ? b.count : ''}
                  </span>
                  <div className="relative flex w-full flex-1 items-end rounded-md bg-elevated/80">
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.35, delay: b.cost * 0.025, ease: EASE_OUT }}
                      style={{ height: `${b.count > 0 ? Math.max(pct, 10) : 0}%` }}
                      className="w-full origin-bottom rounded-md bg-gradient-to-t from-accent to-gold/90"
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-ink-muted tabular-nums">
                    {b.cost === 10 ? '10+' : b.cost}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-surface/90 p-5 ring-1 ring-inset ring-white/5 lg:col-span-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-ink">
              <Coins className="h-4 w-4 text-emerald-400" /> Valor Estimado
            </h2>
            <div className="mt-2 font-display text-3xl font-extrabold text-emerald-400 tabular-nums">
              ${analytics.estimatedTotal.toFixed(2)}
            </div>
            <p className="mt-0.5 text-xs text-ink-muted">
              Suma aproximada del precio de mercado (sin líder).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-white/8 pt-4">
            <div className="rounded-xl border border-white/8 bg-elevated p-2.5 text-center">
              <div className="font-display text-lg font-extrabold text-ink tabular-nums">
                {analytics.personajes}
              </div>
              <div className="text-[10px] font-semibold uppercase text-ink-muted">Personajes</div>
            </div>
            <div className="rounded-xl border border-white/8 bg-elevated p-2.5 text-center">
              <div className="font-display text-lg font-extrabold text-ink tabular-nums">
                {analytics.eventos}
              </div>
              <div className="text-[10px] font-semibold uppercase text-ink-muted">Eventos</div>
            </div>
            <div className="rounded-xl border border-white/8 bg-elevated p-2.5 text-center">
              <div className="font-display text-lg font-extrabold text-ink tabular-nums">
                {analytics.escenarios}
              </div>
              <div className="text-[10px] font-semibold uppercase text-ink-muted">Escenarios</div>
            </div>
          </div>
        </div>
      </section>

      {/* Card List */}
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
            <span className="absolute bottom-2.5 right-2.5 rounded-full bg-accent px-2 py-0.5 font-display text-[11px] font-extrabold text-white shadow tabular-nums">
              x{cc.cantidad}
            </span>
          </Link>
        ))}
      </div>

      {/* Comments Section with Live Composer */}
      <section className="rounded-3xl border border-white/10 bg-surface/90 p-6 ring-1 ring-inset ring-white/5 md:p-8">
        <h2 className="mb-4 font-display text-xl font-extrabold text-ink">
          Comentarios ({comentarios.length})
        </h2>

        <form onSubmit={handlePostComment} className="mb-6 space-y-2.5">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={2}
            placeholder={
              usuario
                ? 'Escribe tu opinión, mejora o experiencia con este mazo...'
                : 'Inicia sesión para comentar este mazo...'
            }
            className="w-full rounded-xl border border-white/12 bg-elevated px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent-hover focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={postingComment || (Boolean(usuario) && !newComment.trim())}
            >
              {postingComment ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              {usuario ? 'Publicar comentario' : 'Iniciar sesión para comentar'}
            </Button>
          </div>
        </form>

        {comentarios.length === 0 ? (
          <p className="text-sm text-ink-muted">Aún no hay comentarios en este mazo.</p>
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {comentarios.map((com) => {
                const isOwn = usuario && com.usuarioAutor?.idUsuario === usuario.idUsuario;
                const canDelete = Boolean(isOwn || canModerate);
                return (
                  <motion.article
                    key={com.idComentario}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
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
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(com.idComentario)}
                          disabled={deletingId === com.idComentario}
                          aria-label="Eliminar comentario"
                          className="cursor-pointer rounded-md p-1 text-ink-muted transition-colors hover:bg-danger/15 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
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
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
}
