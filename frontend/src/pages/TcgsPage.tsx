import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Info } from 'lucide-react';
import { fetchTcgs } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import type { TcgDto } from '@/types/api';

export function TcgsPage() {
  const [items, setItems] = useState<TcgDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetchTcgs()
      .then((res) => setItems(res.items))
      .finally(() => setLoading(false));
  }, []);

  const showNotice = (name: string) => {
    setToast(`El portal de ${name} estará disponible en futuras versiones.`);
    window.setTimeout(() => setToast(null), 3200);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
      <div className="mb-6 border-b border-white/8 pb-5">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Selecciona tu Juego (TCG)
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Explora el portal activo de One Piece TCG y los próximos juegos en integración.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {loading
          ? [0, 1, 2].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-surface" />
            ))
          : items.map((tcg) => {
              const active = tcg.estado === 'active';
              const inner = (
                <>
                  <div className="flex h-48 shrink-0 items-center justify-center overflow-hidden bg-white/95 p-6">
                    <img
                      src={tcg.logo}
                      alt={tcg.nombre}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2.5 p-5">
                    <Badge variant={active ? 'emerald' : 'gold'} className="self-start">
                      {active ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Disponible
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5" /> Próximamente
                        </>
                      )}
                    </Badge>
                    <h2 className="font-display text-lg font-extrabold text-ink">{tcg.nombre}</h2>
                    <p className="text-sm text-ink-muted">{tcg.descripcion}</p>
                    {active && (
                      <div className="mt-auto flex flex-wrap gap-3 pt-3 text-xs font-semibold text-ink-secondary">
                        <span>{tcg.totalCartas.toLocaleString('es-ES')} cartas</span>
                        <span>·</span>
                        <span>{tcg.totalMazos} mazos</span>
                      </div>
                    )}
                  </div>
                </>
              );

              if (active && tcg.ruta) {
                return (
                  <Link
                    key={tcg.id}
                    to={tcg.ruta}
                    className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-1 hover:border-emerald/60"
                  >
                    {inner}
                  </Link>
                );
              }
              return (
                <button
                  key={tcg.id}
                  type="button"
                  onClick={() => showNotice(tcg.nombre)}
                  className="flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-surface text-left transition-[border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-1 hover:border-gold/50"
                >
                  {inner}
                </button>
              );
            })}
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-accent/50 bg-elevated px-4 py-3 text-sm text-ink shadow-2xl"
        >
          <Info className="h-4 w-4 shrink-0 text-accent-hover" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
