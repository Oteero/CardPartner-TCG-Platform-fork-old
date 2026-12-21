import { useEffect, useState } from 'react';
import { BookOpen, Bot, Languages, Loader2, Newspaper, Trophy } from 'lucide-react';
import { fetchArticulos } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TcgImage } from '@/components/tcg/TcgImage';
import type { ArticulosListResponse } from '@/types/api';

interface ArticlesPageProps {
  tipo: 'NOTICIA' | 'GUIA' | 'TORNEO';
}

const config = {
  NOTICIA: {
    title: 'Noticias',
    subtitle: 'Últimas novedades, anuncios oficiales y lanzamientos de One Piece TCG.',
    badge: 'Noticia destacada',
    variant: 'accent' as const,
    icon: Newspaper,
  },
  GUIA: {
    title: 'Guías de Estrategia',
    subtitle: 'Aprende mecánicas, matchups y consejos competitivos de la comunidad.',
    badge: 'Guía destacada',
    variant: 'blue' as const,
    icon: BookOpen,
  },
  TORNEO: {
    title: 'Torneos',
    subtitle: 'Eventos competitivos, regionales y circuitos oficiales.',
    badge: 'Torneo principal',
    variant: 'gold' as const,
    icon: Trophy,
  },
};

export function ArticlesPage({ tipo }: ArticlesPageProps) {
  const [data, setData] = useState<ArticulosListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const meta = config[tipo];
  const Icon = meta.icon;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchArticulos({ tipo })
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
  }, [tipo]);

  const handleTranslate = async (articleId: number) => {
    setTranslating(true);
    try {
      const res = await fetchArticulos({ tipo, traducir: articleId });
      setData(res);
    } finally {
      setTranslating(false);
    }
  };

  const principal = data?.items?.[0] ?? null;
  const secundarios = data?.items?.slice(1) ?? [];

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
      <div className="mb-6 border-b border-white/8 pb-5">
        <h1 className="flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          <Icon className="h-7 w-7 text-accent-hover" /> {meta.title}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">{meta.subtitle}</p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-danger/35 bg-danger/15 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-80 animate-pulse rounded-3xl bg-surface" />
      ) : principal ? (
        <>
          <a
            href={principal.enlaceExterno ?? '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid overflow-hidden rounded-3xl border border-white/10 bg-surface shadow-[0_18px_45px_rgba(0,0,0,0.4)] transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-accent/60 lg:grid-cols-12"
          >
            <div className="lg:col-span-7">
              <TcgImage
                src={principal.portada}
                alt={principal.titulo}
                aspectClassName="aspect-[16/10] lg:h-full"
                fit="cover"
                priority
              />
            </div>
            <div className="flex flex-col justify-center gap-3 p-6 sm:p-8 lg:col-span-5">
              <Badge variant={meta.variant} className="self-start">
                {meta.badge}
              </Badge>
              <h2 className="font-display text-xl font-extrabold leading-snug text-ink sm:text-2xl">
                {principal.titulo}
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                {principal.descripcion}
              </p>
            </div>
          </a>

          {tipo === 'NOTICIA' && (
            <div className="mt-3">
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleTranslate(principal.idArticulo)}
                  disabled={translating}
                >
                  {translating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Languages className="h-4 w-4 text-accent-hover" />
                  )}
                  Traducir noticia con IA
                </Button>
              </div>
              {data?.idArticuloTraducido === principal.idArticulo && data.traduccionArticulo && (
                <div className="mt-2 rounded-xl border border-accent/30 border-l-4 border-l-accent-hover bg-accent/10 p-4 text-sm text-ink">
                  <div className="mb-1 flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-rose-300">
                    <Bot className="h-4 w-4" /> Traducción IA
                  </div>
                  {data.traduccionArticulo}
                </div>
              )}
            </div>
          )}

          {secundarios.length > 0 && (
            <section className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {secundarios.map((a) => (
                <a
                  key={a.idArticulo}
                  href={a.enlaceExterno ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-accent/60"
                >
                  <TcgImage
                    src={a.portada}
                    alt={a.titulo}
                    aspectClassName="aspect-[16/10]"
                    fit="cover"
                  />
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <h3 className="line-clamp-2 font-display text-[16px] font-bold leading-snug text-ink">
                      {a.titulo}
                    </h3>
                    {a.descripcion && (
                      <p className="line-clamp-3 text-sm text-ink-muted">{a.descripcion}</p>
                    )}
                  </div>
                </a>
              ))}
            </section>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/14 bg-surface p-12 text-center text-sm text-ink-muted">
          No hay contenido disponible en esta categoría.
        </div>
      )}
    </div>
  );
}
