import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, Calendar, Hammer, Heart, Layers, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiToggleWishlist, fetchPerfil } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { TcgImage } from '@/components/tcg/TcgImage';
import { EASE_OUT } from '@/lib/motion';
import type { PerfilResponse } from '@/types/api';

type ProfileTab = 'mazos' | 'favoritos' | 'wishlist';

export function ProfilePage() {
  const { usuario, loading: authLoading } = useAuth();
  const [data, setData] = useState<PerfilResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<ProfileTab>('mazos');
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!usuario) return;
    let active = true;
    setLoading(true);
    fetchPerfil()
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
  }, [usuario]);

  if (!authLoading && !usuario) {
    return <Navigate to="/login" state={{ from: '/perfil' }} replace />;
  }

  const handleRemoveWishlist = async (idCarta: string) => {
    setRemovingId(idCarta);
    try {
      await apiToggleWishlist(idCarta);
      setData((prev) =>
        prev
          ? {
              ...prev,
              wishlist: prev.wishlist.filter((c) => c.idCarta !== idCarta),
              stats: { ...prev.stats, totalWishlist: Math.max(0, prev.stats.totalWishlist - 1) },
            }
          : prev,
      );
    } finally {
      setRemovingId(null);
    }
  };

  const tabs: { id: ProfileTab; label: string; count: number; icon: typeof Layers }[] = [
    { id: 'mazos', label: 'Mis Mazos', count: data?.stats.totalMazosCreados ?? 0, icon: Layers },
    { id: 'favoritos', label: 'Favoritos', count: data?.stats.totalFavoritos ?? 0, icon: Bookmark },
    { id: 'wishlist', label: 'Wishlist', count: data?.stats.totalWishlist ?? 0, icon: Heart },
  ];

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
      {/* Banner Header */}
      <section className="relative overflow-hidden rounded-3xl border border-white/12 bg-surface p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 12% 20%, rgba(225,29,72,0.22), transparent 40%), radial-gradient(circle at 90% 80%, rgba(245,158,11,0.14), transparent 42%)',
          }}
        />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <img
              src={usuario?.avatarUrl ?? '/CardPartner/img/default-avatar.png'}
              alt={usuario?.apodoUsuario ?? 'Perfil'}
              className="h-20 w-20 rounded-2xl border-2 border-accent/60 object-cover shadow-[0_12px_28px_rgba(225,29,72,0.28)] sm:h-24 sm:w-24"
              onError={(e) => {
                e.currentTarget.src = '/CardPartner/img/default-avatar.png';
              }}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  {usuario?.apodoUsuario ?? 'Cargando...'}
                </h1>
                {usuario?.rol && <Badge variant="gold">{usuario.rol}</Badge>}
              </div>
              <p className="mt-1 text-sm text-ink-muted">{usuario?.email}</p>
              {usuario?.fechaRegistro && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-ink-secondary">
                  <Calendar className="h-3.5 w-3.5 text-accent-hover" />
                  Miembro desde {usuario.fechaRegistro.slice(0, 10)}
                </p>
              )}
            </div>
          </div>

          <Link to="/deck-builder" className={buttonClasses('primary', 'md', 'self-start md:self-auto')}>
            <Hammer className="h-4 w-4" /> Nuevo Mazo
          </Link>
        </div>

        {/* Stat Strip */}
        <div className="relative z-10 mt-6 grid grid-cols-3 gap-2 border-t border-white/8 pt-5 sm:gap-3">
          {tabs.map(({ id, label, count, icon: Icon }) => (
            <div
              key={id}
              className="rounded-xl border border-white/8 bg-elevated/80 px-2.5 py-3 text-center sm:px-4 sm:text-left"
            >
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wide text-ink-muted sm:justify-start sm:gap-1.5 sm:text-[11px] sm:tracking-wider">
                <Icon className="hidden h-3.5 w-3.5 shrink-0 text-accent-hover sm:inline" />
                <span>{label}</span>
              </div>
              <div className="mt-1 font-display text-xl font-extrabold text-ink tabular-nums sm:text-2xl">
                {count}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {tabs.map(({ id, label, count, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`relative inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
                active ? 'text-white' : 'text-ink-secondary hover:bg-white/6 hover:text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="profile-tab"
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="absolute inset-0 -z-10 rounded-xl bg-accent shadow-[0_6px_18px_rgba(225,29,72,0.3)]"
                />
              )}
              <Icon className="h-4 w-4" />
              {label}
              <span className="rounded-full bg-black/25 px-2 py-0.5 text-[10px] tabular-nums">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-danger/35 bg-danger/15 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="mt-6"
          >
            {tab === 'mazos' && (
              data && data.misMazos.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {data.misMazos.map((m) => (
                    <Link
                      key={m.idMazo}
                      to={`/mazos/${m.idMazo}`}
                      className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-accent/60"
                    >
                      <TcgImage
                        src={m.cartaLider?.imagen}
                        alt={m.cartaLider?.nombreCarta ?? m.nombreMazo}
                        aspectClassName="aspect-[4/5]"
                        className="p-3"
                      />
                      <div className="border-t border-white/8 p-4">
                        <Badge variant={m.esOficial ? 'gold' : 'accent'} className="mb-2">
                          {m.esOficial ? 'META' : m.esPublico ? 'Público' : 'Privado'}
                        </Badge>
                        <h3 className="line-clamp-2 font-display text-sm font-bold text-ink">
                          {m.nombreMazo}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/14 bg-surface p-12 text-center text-sm text-ink-muted">
                  Aún no has creado ningún mazo. ¡Empieza en el Constructor de Mazos!
                </div>
              )
            )}

            {tab === 'favoritos' && (
              data && data.favoritos.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {data.favoritos.map((m) => (
                    <Link
                      key={m.idMazo}
                      to={`/mazos/${m.idMazo}`}
                      className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-accent/60"
                    >
                      <TcgImage
                        src={m.cartaLider?.imagen}
                        alt={m.cartaLider?.nombreCarta ?? m.nombreMazo}
                        aspectClassName="aspect-[4/5]"
                        className="p-3"
                      />
                      <div className="border-t border-white/8 p-4">
                        <Badge variant={m.esOficial ? 'gold' : 'blue'} className="mb-2">
                          {m.esOficial ? 'META' : 'Guardado'}
                        </Badge>
                        <h3 className="line-clamp-2 font-display text-sm font-bold text-ink">
                          {m.nombreMazo}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/14 bg-surface p-12 text-center text-sm text-ink-muted">
                  Todavía no has guardado ningún mazo en favoritos.
                </div>
              )
            )}

            {tab === 'wishlist' && (
              data && data.wishlist.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {data.wishlist.map((c) => (
                    <div
                      key={c.idCarta}
                      className="group relative flex flex-col overflow-hidden rounded-xl border border-white/10 bg-surface p-2"
                    >
                      <Link to={`/cartas/${encodeURIComponent(c.idCarta)}`}>
                        <TcgImage src={c.imagen} alt={c.nombreCarta} aspectClassName="aspect-[5/7]" />
                      </Link>
                      <div className="mt-2 px-1">
                        <Link
                          to={`/cartas/${encodeURIComponent(c.idCarta)}`}
                          className="line-clamp-1 text-xs font-bold text-ink hover:text-accent-hover"
                        >
                          {c.nombreCarta}
                        </Link>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-emerald-300 tabular-nums">
                            {c.precio > 0 ? `$${c.precio.toFixed(2)}` : c.idCarta}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveWishlist(c.idCarta)}
                            disabled={removingId === c.idCarta}
                            aria-label={`Quitar ${c.nombreCarta} de wishlist`}
                            className="cursor-pointer rounded-md p-1 text-ink-muted transition-colors hover:bg-danger/15 hover:text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/14 bg-surface p-12 text-center text-sm text-ink-muted">
                  Tu lista de deseos está vacía. Explora el catálogo para añadir cartas.
                </div>
              )
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
