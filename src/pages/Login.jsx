import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sprout } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { ApiError } from '@/api/http';
import { FullScreenSpinner, Spinner } from '@/components/Spinner';

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname ?? '/';

  if (loading) return <FullScreenSpinner />;
  if (user) return <Navigate to={from} replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.firstError() : 'No se pudo iniciar sesión. Inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-paper px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-ink">
            <Sprout className="h-6 w-6 text-wheat" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <h1 className="text-xl font-semibold">AgroData Bolivia</h1>
            <p className="text-sm text-mute">Panel administrador</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 rounded-lg border border-line bg-white p-6" noValidate>
          {error && (
            <div role="alert" className="rounded-md bg-danger-tint px-3 py-2 text-sm text-danger">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="label">Correo electrónico</label>
            <input
              id="email" type="email" autoComplete="username" required autoFocus
              className="input" value={email} onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="password" className="label">Contraseña</label>
            <div className="relative">
              <input
                id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required
                className="input pr-10" value={password} onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button" onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-mute hover:text-ink"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={submitting || !email || !password}>
            {submitting && <Spinner className="h-4 w-4" />}
            Ingresar
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-mute">
          Acceso solo para administradores y moderadores.
        </p>
      </div>
    </div>
  );
}
