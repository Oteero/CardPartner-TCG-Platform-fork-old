import { Link } from 'react-router-dom';
import { BrandEmblem } from './BrandEmblem';

const footerCols = [
  {
    title: 'Explorar',
    links: [
      { to: '/', label: 'Inicio' },
      { to: '/tcgs', label: 'TCGs' },
      { to: '/cartas', label: 'Catálogo de Cartas' },
    ],
  },
  {
    title: 'Mazos',
    links: [
      { to: '/mazos', label: 'Comunidad' },
      { to: '/mazos/meta', label: 'META Decks' },
      { to: '/deck-builder', label: 'Constructor de Mazos' },
      { to: '/simulador', label: 'Simulador de Partida' },
      { to: '/sobres', label: 'Abrir Sobres' },
    ],
  },
  {
    title: 'Social',
    links: [
      { to: '/noticias', label: 'Noticias' },
      { to: '/torneos', label: 'Torneos' },
      { to: '/guias', label: 'Guías de Estrategia' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/8 bg-base/90">
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-ink">
              <BrandEmblem size="sm" />
              <span>
                Card<span className="text-accent-hover">Partner</span>
              </span>
            </Link>
            <p className="mt-2.5 max-w-xs text-sm text-ink-muted">
              Plataforma todo en uno para jugadores de TCG. Catálogo, mazos, comunidad e IA contextual sobre One Piece TCG.
            </p>
          </div>

          {footerCols.map((col) => (
            <div key={col.title}>
              <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-ink">
                {col.title}
              </h3>
              <ul className="space-y-2 text-sm text-ink-muted">
                {col.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="transition-colors duration-150 hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-6 text-xs text-ink-muted">
          <span>CardPartner TCG Platform</span>
          <span>Migración React + Vite + Tailwind + Motion</span>
        </div>
      </div>
    </footer>
  );
}
