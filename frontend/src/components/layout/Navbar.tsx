import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  BookOpen,
  ChevronDown,
  Crown,
  Gamepad2,
  Hammer,
  Layers,
  LogOut,
  Menu,
  Newspaper,
  PackageOpen,
  Search,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { buttonClasses } from '@/components/ui/Button';
import { BrandEmblem } from './BrandEmblem';
import { EASE_DRAWER, EASE_OUT } from '@/lib/motion';
import { cn } from '@/lib/utils';

const socialItems = [
  { to: '/noticias', label: 'Noticias', icon: Zap },
  { to: '/torneos', label: 'Torneos', icon: Trophy },
  { to: '/guias', label: 'Guías', icon: BookOpen },
];

const deckItems = [
  { to: '/mazos', label: 'Comunidad', icon: Users },
  { to: '/mazos/meta', label: 'META Decks', icon: Crown },
  { to: '/deck-builder', label: 'Constructor de mazos', icon: Hammer },
  { to: '/simulador', label: 'Simulador de Partida', icon: Gamepad2 },
  { to: '/sobres', label: 'Abrir Sobres', icon: PackageOpen },
];

export function Navbar({ onOpenSearch }: { onOpenSearch?: () => void }) {
  const { usuario, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'social' | 'mazos' | null>(null);
  const [mobileGroup, setMobileGroup] = useState<'social' | 'mazos' | null>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isSocialActive = ['/noticias', '/torneos', '/guias'].some((p) =>
    location.pathname.startsWith(p),
  );
  const isMazosActive = location.pathname.startsWith('/mazos') || location.pathname.startsWith('/deck-builder');

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/8 bg-elevated/85 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="inline-flex items-center gap-2.5 transition-opacity duration-150 hover:opacity-90">
          <BrandEmblem />
          <span className="font-display text-lg font-extrabold tracking-tight text-ink">
            Card<span className="text-accent-hover">Partner</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
          <Link
            to="/tcgs"
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider transition-[background-color,color] duration-150',
              location.pathname.startsWith('/tcgs')
                ? 'bg-white/8 text-ink'
                : 'text-ink-secondary hover:bg-white/6 hover:text-ink',
            )}
          >
            <Gamepad2 className="h-4 w-4" /> TCGs
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('social')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'social' ? null : 'social')}
              aria-expanded={openDropdown === 'social'}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider transition-[background-color,color] duration-150',
                isSocialActive
                  ? 'bg-white/8 text-ink'
                  : 'text-ink-secondary hover:bg-white/6 hover:text-ink',
              )}
            >
              <Newspaper className="h-4 w-4" /> Social
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-150 ease-[var(--ease-out)]',
                  openDropdown === 'social' && 'rotate-180',
                )}
              />
            </button>

            <AnimatePresence>
              {openDropdown === 'social' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="absolute left-1/2 top-full mt-2 w-52 origin-top -translate-x-1/2 rounded-xl border border-white/14 bg-elevated p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                >
                  {socialItems.map(({ to, label, icon: Icon }) => (
                    <Link
                      key={to}
                      to={to}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary transition-[background-color,color] duration-150 hover:bg-accent/15 hover:text-ink"
                    >
                      <Icon className="h-4 w-4 text-accent-hover" />
                      {label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('mazos')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'mazos' ? null : 'mazos')}
              aria-expanded={openDropdown === 'mazos'}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider transition-[background-color,color] duration-150',
                isMazosActive
                  ? 'bg-white/8 text-ink'
                  : 'text-ink-secondary hover:bg-white/6 hover:text-ink',
              )}
            >
              <Layers className="h-4 w-4" /> Mazos
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-150 ease-[var(--ease-out)]',
                  openDropdown === 'mazos' && 'rotate-180',
                )}
              />
            </button>

            <AnimatePresence>
              {openDropdown === 'mazos' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="absolute left-1/2 top-full mt-2 w-56 origin-top -translate-x-1/2 rounded-xl border border-white/14 bg-elevated p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                >
                  {deckItems.map(({ to, label, icon: Icon }) => (
                    <Link
                      key={to}
                      to={to}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary transition-[background-color,color] duration-150 hover:bg-accent/15 hover:text-ink"
                    >
                      <Icon className="h-4 w-4 text-accent-hover" />
                      {label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            to="/cartas"
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider transition-[background-color,color] duration-150',
              location.pathname.startsWith('/cartas')
                ? 'bg-white/8 text-ink'
                : 'text-ink-secondary hover:bg-white/6 hover:text-ink',
            )}
          >
            <Layers className="h-4 w-4" /> Cartas
          </Link>
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Abrir buscador rápido (Ctrl+K)"
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-surface/80 px-3.5 text-xs font-medium text-ink-muted transition-[border-color,color,background-color] duration-150 hover:border-white/25 hover:bg-surface-hover hover:text-ink"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Buscar…</span>
              <kbd className="rounded border border-white/12 bg-base/80 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                Ctrl K
              </kbd>
            </button>
          )}
          {usuario ? (
            <>
              <Link
                to="/perfil"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-surface py-1 pl-1 pr-3.5 transition-[border-color,background-color] duration-150 hover:border-accent/50 hover:bg-surface-hover"
              >
                <img
                  src={usuario.avatarUrl}
                  alt={usuario.apodoUsuario}
                  className="h-8 w-8 rounded-full border border-accent object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/CardPartner/img/default-avatar.png';
                  }}
                />
                <span className="max-w-[110px] truncate text-sm font-semibold text-ink">
                  {usuario.apodoUsuario}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className={buttonClasses('ghost', 'sm')}
              >
                <LogOut className="h-3.5 w-3.5" /> Salir
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={buttonClasses('ghost', 'sm')}>
                Entrar
              </Link>
              <Link to="/registro" className={buttonClasses('primary', 'sm')}>
                Registrarse
              </Link>
            </>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 lg:hidden">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Abrir buscador"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-surface text-ink transition-[background-color,border-color] duration-150 hover:bg-surface-hover"
            >
              <Search className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-surface text-ink transition-[background-color,border-color] duration-150 hover:bg-surface-hover"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-accent via-rose-400 to-gold"
      />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_DRAWER }}
            className="border-t border-white/10 bg-elevated px-4 pb-5 pt-3 shadow-[0_24px_60px_rgba(0,0,0,0.55)] lg:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Navegación móvil">
              <Link
                to="/tcgs"
                className="flex h-11 items-center gap-3 rounded-lg px-3 font-display text-xs font-bold uppercase tracking-wider text-ink-secondary transition-[background-color,color] duration-150 hover:bg-white/6 hover:text-ink"
              >
                <Gamepad2 className="h-4 w-4 shrink-0 text-accent-hover" />
                <span>TCGs</span>
              </Link>

              <div>
                <button
                  type="button"
                  onClick={() => setMobileGroup(mobileGroup === 'social' ? null : 'social')}
                  className="flex h-11 w-full cursor-pointer items-center justify-between rounded-lg px-3 font-display text-xs font-bold uppercase tracking-wider text-ink-secondary transition-[background-color,color] duration-150 hover:bg-white/6 hover:text-ink"
                >
                  <span className="flex items-center gap-3">
                    <Newspaper className="h-4 w-4 shrink-0 text-accent-hover" />
                    <span>Social</span>
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 transition-transform duration-150',
                      mobileGroup === 'social' && 'rotate-180',
                    )}
                  />
                </button>
                {mobileGroup === 'social' && (
                  <div className="ml-4 mt-1 flex flex-col gap-0.5 border-l border-white/10 pl-3">
                    {socialItems.map(({ to, label, icon: Icon }) => (
                      <Link
                        key={to}
                        to={to}
                        className="flex h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-ink-secondary hover:bg-accent/15 hover:text-ink"
                      >
                        <Icon className="h-4 w-4 text-accent-hover" />
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setMobileGroup(mobileGroup === 'mazos' ? null : 'mazos')}
                  className="flex h-11 w-full cursor-pointer items-center justify-between rounded-lg px-3 font-display text-xs font-bold uppercase tracking-wider text-ink-secondary transition-[background-color,color] duration-150 hover:bg-white/6 hover:text-ink"
                >
                  <span className="flex items-center gap-3">
                    <Layers className="h-4 w-4 shrink-0 text-accent-hover" />
                    <span>Mazos</span>
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 transition-transform duration-150',
                      mobileGroup === 'mazos' && 'rotate-180',
                    )}
                  />
                </button>
                {mobileGroup === 'mazos' && (
                  <div className="ml-4 mt-1 flex flex-col gap-0.5 border-l border-white/10 pl-3">
                    {deckItems.map(({ to, label, icon: Icon }) => (
                      <Link
                        key={to}
                        to={to}
                        className="flex h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-ink-secondary hover:bg-accent/15 hover:text-ink"
                      >
                        <Icon className="h-4 w-4 text-accent-hover" />
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to="/cartas"
                className="flex h-11 items-center gap-3 rounded-lg px-3 font-display text-xs font-bold uppercase tracking-wider text-ink-secondary transition-[background-color,color] duration-150 hover:bg-white/6 hover:text-ink"
              >
                <Layers className="h-4 w-4 shrink-0 text-accent-hover" />
                <span>Cartas</span>
              </Link>
            </nav>

            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-4">
              {usuario ? (
                <>
                  <Link
                    to="/perfil"
                    className={buttonClasses('secondary', 'md', 'w-full')}
                  >
                    Perfil
                  </Link>
                  <button
                    type="button"
                    onClick={() => logout()}
                    className={buttonClasses('ghost', 'md', 'w-full')}
                  >
                    <LogOut className="h-4 w-4" /> Salir
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className={buttonClasses('secondary', 'md', 'w-full')}>
                    Entrar
                  </Link>
                  <Link to="/registro" className={buttonClasses('primary', 'md', 'w-full')}>
                    Registrarse
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
