import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Hammer, Layers, Newspaper, Trophy, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { HeroSection } from '@/components/home/HeroSection';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { TcgCard3D } from '@/components/tcg/TcgCard3D';
import { TcgImage } from '@/components/tcg/TcgImage';
import { EASE_OUT, VIEWPORT_ONCE } from '@/lib/motion';

export function HomePage() {
  const { inicioData, loading } = useAuth();

  const guiaPrincipal = inicioData?.guiasRecomendadas?.[0] ?? null;
  const mazos = inicioData?.mazosRecomendados ?? [];
  const noticias = inicioData?.noticiasRecientes ?? [];
  const cartasDestacadas = inicioData?.cartasDestacadas ?? [];

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 sm:py-8">
      <HeroSection
        featuredCards={cartasDestacadas}
        totalCartas={inicioData?.stats.totalCartas}
      />

      {/* Glassmorphic Live Stats Strip */}
      {inicioData?.stats && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.14, ease: EASE_OUT }}
          className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
        >
          {[
            {
              label: 'Cartas en catálogo',
              value: inicioData.stats.totalCartas.toLocaleString('es-ES'),
              icon: Layers,
              tint: 'text-emerald-300 border-emerald/25 bg-emerald/10',
            },
            {
              label: 'Mazos publicados',
              value: inicioData.stats.totalMazos.toLocaleString('es-ES'),
              icon: Hammer,
              tint: 'text-accent-hover border-accent/25 bg-accent/10',
            },
            {
              label: 'Artículos y guías',
              value: inicioData.stats.totalArticulos.toLocaleString('es-ES'),
              icon: Newspaper,
              tint: 'text-sky-300 border-sky-accent/25 bg-sky-accent/10',
            },
            {
              label: 'Jugadores activos',
              value: (inicioData.stats.totalUsuarios ?? 18).toLocaleString('es-ES'),
              icon: Users,
              tint: 'text-amber-300 border-gold/25 bg-gold/10',
            },
          ].map(({ label, value, icon: Icon, tint }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-surface/80 px-4 py-3.5 shadow-[0_8px_22px_rgba(0,0,0,0.28)] ring-1 ring-inset ring-white/5 backdrop-blur-sm"
            >
              <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${tint}`}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="font-display text-lg font-extrabold leading-none text-ink tabular-nums sm:text-xl">
                  {value}
                </div>
                <div className="mt-1 truncate text-[11px] font-medium text-ink-muted">
                  {label}
                </div>
              </div>
            </div>
          ))}
        </motion.section>
      )}

      {/* Primary equal-height 2-column showcase */}
      <section className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Última Guía */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="flex h-full flex-col rounded-2xl border border-white/10 bg-surface p-6 shadow-[0_10px_28px_rgba(0,0,0,0.3)] lg:col-span-5"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <BookOpen className="h-5 w-5 text-sky-accent" /> Última Guía
            </h2>
            <Link to="/guias" className={buttonClasses('ghost', 'sm')}>
              Ver todas
            </Link>
          </div>

          {loading ? (
            <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-elevated" />
          ) : guiaPrincipal ? (
            <a
              href={guiaPrincipal.enlaceExterno ?? '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-1 flex-col overflow-hidden rounded-xl border border-white/10 bg-elevated transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-accent/60"
            >
              <TcgImage
                src={guiaPrincipal.portada}
                alt={guiaPrincipal.titulo}
                aspectClassName="aspect-[16/10]"
                fit="cover"
              />
              <div className="flex flex-1 flex-col p-4">
                <Badge variant="blue" className="mb-2.5 self-start">
                  Estrategia
                </Badge>
                <h3 className="line-clamp-2 font-display text-[16px] font-bold leading-snug text-ink group-hover:text-white">
                  {guiaPrincipal.titulo}
                </h3>
                {guiaPrincipal.descripcion && (
                  <p className="mt-2 line-clamp-2 text-sm text-ink-muted">
                    {guiaPrincipal.descripcion}
                  </p>
                )}
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-sky-300">
                  Leer guía <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
              </div>
            </a>
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/12 bg-elevated/60 p-8 text-sm text-ink-muted">
              Aún no hay guías publicadas.
            </div>
          )}
        </motion.div>

        {/* Nuevos Mazos de la Comunidad */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.3, delay: 0.06, ease: EASE_OUT }}
          className="flex h-full flex-col rounded-2xl border border-white/10 bg-surface p-6 shadow-[0_10px_28px_rgba(0,0,0,0.3)] lg:col-span-7"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <Layers className="h-5 w-5 text-accent-hover" /> Nuevos Mazos de la Comunidad
            </h2>
            <Link to="/mazos" className={buttonClasses('ghost', 'sm')}>
              Ver todos
            </Link>
          </div>

          {loading ? (
            <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-elevated" />
              ))}
            </div>
          ) : mazos.length > 0 ? (
            <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
              {mazos.map((m) => (
                <TcgCard3D key={m.idMazo} className="rounded-xl">
                  <Link
                    to={`/mazos/${m.idMazo}`}
                    className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-elevated transition-colors duration-150 hover:border-accent/60"
                  >
                    <TcgImage
                      src={m.cartaLider?.imagen}
                      alt={m.cartaLider?.nombreCarta ?? m.nombreMazo}
                      aspectClassName="aspect-[3/4]"
                      fit="contain"
                      className="p-2"
                    />
                    <div className="flex flex-1 flex-col gap-1.5 border-t border-white/8 p-3">
                      <Badge variant={m.esOficial ? 'gold' : 'accent'} className="self-start text-[10px]">
                        {m.cartaLider?.color ?? (m.esOficial ? 'META' : 'Comunidad')}
                      </Badge>
                      <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-ink">
                        {m.nombreMazo}
                      </h3>
                      <div className="mt-auto flex items-center gap-2 pt-1">
                        <img
                          src={m.usuarioCreador?.avatarUrl ?? `/CardPartner/AvatarServlet?id=${m.idUsuarioCreador}`}
                          alt={m.usuarioCreador?.apodoUsuario ?? `Creador #${m.idUsuarioCreador}`}
                          className="h-5 w-5 shrink-0 rounded-full border border-white/15 object-cover"
                          onError={(e) => {
                            e.currentTarget.src = '/CardPartner/img/default-avatar.png';
                          }}
                        />
                        <span className="truncate text-xs text-ink-muted">
                          {m.usuarioCreador?.apodoUsuario ?? m.cartaLider?.nombreCarta ?? `Creador #${m.idUsuarioCreador}`}
                        </span>
                      </div>
                    </div>
                  </Link>
                </TcgCard3D>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/12 bg-elevated/60 p-8 text-sm text-ink-muted">
              No hay mazos publicados todavía.
            </div>
          )}
        </motion.div>
      </section>

      {/* Below the fold 1: Quick Platform Access */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className="mt-12"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold tracking-tight text-ink">
            Explora la plataforma
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link
            to="/deck-builder"
            className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-surface p-5 transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-accent/60"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent/15 text-accent-hover">
              <Hammer className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-[16px] font-bold text-ink">Constructor de Mazos</h3>
              <p className="mt-1 text-sm text-ink-muted">
                Filtros por color de líder, límite de 4 copias y barra de progreso 50/50.
              </p>
            </div>
          </Link>

          <Link
            to="/cartas"
            className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-surface p-5 transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-emerald/60"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald/35 bg-emerald/15 text-emerald-300">
              <Layers className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-[16px] font-bold text-ink">
                Explorador de Cartas
                {inicioData?.stats.totalCartas ? (
                  <span className="ml-2 text-xs font-semibold text-emerald-300">
                    {inicioData.stats.totalCartas.toLocaleString('es-ES')}
                  </span>
                ) : null}
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                Filtra por color, tipo y atributo con precios actualizados de mercado.
              </p>
            </div>
          </Link>

          <Link
            to="/torneos"
            className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-surface p-5 transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-gold/60"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/35 bg-gold/15 text-amber-300">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-[16px] font-bold text-ink">Torneos Competitivos</h3>
              <p className="mt-1 text-sm text-ink-muted">
                Eventos oficiales, regionales y novedades del circuito competitivo.
              </p>
            </div>
          </Link>
        </div>
      </motion.section>

      {/* Below the fold 2: Latest News */}
      {noticias.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="mt-12 pb-6"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-ink">
              <Newspaper className="h-5 w-5 text-accent-hover" /> Últimas Noticias
            </h2>
            <Link to="/noticias" className={buttonClasses('ghost', 'sm')}>
              Ver noticias
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {noticias.map((n) => (
              <a
                key={n.idArticulo}
                href={n.enlaceExterno ?? '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-accent/60"
              >
                <TcgImage
                  src={n.portada}
                  alt={n.titulo}
                  aspectClassName="aspect-[16/10]"
                  fit="cover"
                />
                <div className="flex flex-1 flex-col p-4">
                  <Badge variant="accent" className="mb-2 self-start text-[10px]">
                    Noticia
                  </Badge>
                  <h3 className="line-clamp-2 font-display text-[15px] font-bold leading-snug text-ink">
                    {n.titulo}
                  </h3>
                  {n.descripcion && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">{n.descripcion}</p>
                  )}
                </div>
              </a>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
}
