import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { apiGoogleLogin, apiLogin } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { BrandEmblem } from '@/components/layout/BrandEmblem';
import { EASE_OUT } from '@/lib/motion';

const GOOGLE_CLIENT_ID =
  '825568955910-g3ogkeqqj3ajurck5gd7bgfci04irrot.apps.googleusercontent.com';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export function LoginPage() {
  const { setUsuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/';
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [recordar, setRecordar] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const initGoogle = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          setError(null);
          setSubmitting(true);
          try {
            const res = await apiGoogleLogin(response.credential);
            setUsuario(res.usuario);
            navigate(redirectTo, { replace: true });
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al iniciar sesión con Google.');
          } finally {
            setSubmitting(false);
          }
        },
        auto_select: false,
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        type: 'standard',
        shape: 'rectangular',
        theme: 'filled_black',
        text: 'continue_with',
        size: 'large',
        locale: 'es',
        width: 320,
        logo_alignment: 'center',
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
      if (existing) {
        existing.addEventListener('load', initGoogle, { once: true });
      } else {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.addEventListener('load', initGoogle, { once: true });
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
    };
  }, [navigate, redirectTo, setUsuario]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiLogin({ email, password, recordar });
      setUsuario(res.usuario);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-180px)] max-w-md items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className="w-full rounded-3xl border border-white/12 bg-elevated/90 p-8 shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-md"
      >
        <header className="mb-6 text-center">
          <BrandEmblem size="lg" className="mx-auto mb-3" />
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Iniciar Sesión
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Accede a tu cuenta de CardPartner para guardar mazos y valorar estrategias.
          </p>
        </header>

        {error && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-danger/35 bg-danger/15 px-4 py-3 text-sm text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Correo electrónico"
              required
              autoComplete="email"
              className="w-full rounded-xl border border-white/14 bg-surface py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-accent-hover focus:outline-none focus:ring-2 focus:ring-accent/25"
            />
          </div>

          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-white/14 bg-surface py-3 pl-10 pr-11 text-sm text-ink placeholder:text-ink-muted focus:border-accent-hover focus:outline-none focus:ring-2 focus:ring-accent/25"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-ink-muted hover:text-ink"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-secondary">
            <input
              type="checkbox"
              checked={recordar}
              onChange={(e) => setRecordar(e.target.checked)}
              className="h-4 w-4 rounded accent-accent"
            />
            Mantener sesión iniciada
          </label>

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Entrando…
              </>
            ) : (
              'Entrar'
            )}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          <span className="h-px flex-1 bg-white/10" />
          <span>O continúa con</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <div ref={googleBtnRef} className="flex min-h-[44px] w-full items-center justify-center" />

        <div className="mt-6 text-center text-sm text-ink-muted">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="font-semibold text-rose-300 hover:underline">
            Regístrate aquí
          </Link>
        </div>

        <Link
          to="/"
          className="mt-4 flex items-center justify-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver al inicio
        </Link>
      </motion.div>
    </div>
  );
}
