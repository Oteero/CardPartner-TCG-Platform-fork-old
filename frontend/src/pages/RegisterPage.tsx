import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Upload,
  User,
} from 'lucide-react';
import { apiRegister } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { BrandEmblem } from '@/components/layout/BrandEmblem';
import { EASE_OUT } from '@/lib/motion';

export function RegisterPage() {
  const { setUsuario } = useAuth();
  const navigate = useNavigate();

  const [apodo, setApodo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [avatar, setAvatar] = useState<File | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [showRepeat, setShowRepeat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const hasRepeat = repeatPassword.length > 0;
  const passwordsMatch = password === repeatPassword;
  const showMismatch = hasRepeat && !passwordsMatch;
  const showMatch = hasRepeat && passwordsMatch;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!passwordsMatch) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('nuevo_usuario', apodo.trim());
      formData.append('email', email.trim());
      formData.append('nueva_password', password);
      formData.append('repetir_password', repeatPassword);
      if (avatar) formData.append('avatar', avatar);

      const res = await apiRegister(formData);
      setUsuario(res.usuario);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la cuenta.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-180px)] max-w-md items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className="w-full rounded-3xl border border-white/12 bg-elevated/90 p-8 shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-md"
      >
        <header className="mb-6 text-center">
          <BrandEmblem size="lg" className="mx-auto mb-3" />
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Crear Cuenta
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Únete a la comunidad de CardPartner y construye tus propios mazos.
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
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={apodo}
              onChange={(e) => setApodo(e.target.value)}
              placeholder="Nombre de usuario"
              required
              autoComplete="username"
              className="w-full rounded-xl border border-white/14 bg-surface py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-accent-hover focus:outline-none focus:ring-2 focus:ring-accent/25"
            />
          </div>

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

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/16 bg-surface/60 px-4 py-3 text-xs text-ink-secondary transition-colors hover:border-white/30">
            <Upload className="h-4 w-4 shrink-0 text-accent-hover" />
            <span className="truncate">
              {avatar ? avatar.name : 'Foto de perfil (opcional)'}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setAvatar(e.target.files?.[0] ?? null)}
            />
          </label>

          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              required
              autoComplete="new-password"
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

          <div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type={showRepeat ? 'text' : 'password'}
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
                placeholder="Repite tu contraseña"
                required
                autoComplete="new-password"
                className={`w-full rounded-xl border bg-surface py-3 pl-10 pr-11 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 ${
                  showMismatch
                    ? 'border-danger focus:border-danger focus:ring-danger/25'
                    : showMatch
                      ? 'border-emerald focus:border-emerald focus:ring-emerald/25'
                      : 'border-white/14 focus:border-accent-hover focus:ring-accent/25'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowRepeat((v) => !v)}
                aria-label={showRepeat ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-ink-muted hover:text-ink"
              >
                {showRepeat ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="mt-1.5 min-h-[18px]" aria-live="polite">
              {showMismatch && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-red-300">
                  <AlertCircle className="h-3.5 w-3.5" /> Las contraseñas no coinciden.
                </p>
              )}
              {showMatch && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Las contraseñas coinciden.
                </p>
              )}
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={submitting || showMismatch}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Creando cuenta…
              </>
            ) : (
              'Registrarse'
            )}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-ink-muted">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-semibold text-rose-300 hover:underline">
            Inicia sesión aquí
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
