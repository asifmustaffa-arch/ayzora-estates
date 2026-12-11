import { useState, type FormEvent } from 'react';
import { AlertCircle, Eye, EyeOff, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AdminNoIndexMeta } from '../../components/admin/AdminNoIndexMeta';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useToast } from '../../context/ToastContext';

export function AdminLoginPage() {
  const { adminUser, isDevPreviewMode, loginWithPassword } = useAdminAuth();
  const { businessSettings } = useSiteData();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/admin';

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (adminUser && adminUser.expiresAt > Date.now()) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const result = await loginWithPassword(password);
    setIsSubmitting(false);

    if (result.ok) {
      setPassword('');
      notify(
        isDevPreviewMode
          ? 'Signed in to development-only admin preview.'
          : 'Administrator session authenticated.',
        'success',
      );
      navigate(redirectTo, { replace: true });
      return;
    }

    setErrorMessage(result.error ?? 'Incorrect password. Please try again.');
  }

  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-4">
      <AdminNoIndexMeta />

      <div className="w-full max-w-md space-y-4">
        <div className="rounded-2xl border border-ivory-border bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Badge tone="charcoal">
                <Lock className="h-3 w-3 text-gold-400" />
                <span>Restricted Admin Portal</span>
              </Badge>
              <Badge tone="gold">
                {isDevPreviewMode ? 'Development-Only Auth' : 'Server Auth'}
              </Badge>
            </div>

            <h1 className="text-2xl font-semibold text-charcoal pt-1">
              {businessSettings.brandName} — Admin Login
            </h1>
            <p className="text-xs text-charcoal-soft leading-relaxed">
              Administrator access only. No public registration is available.
            </p>
          </div>

          {isDevPreviewMode ? (
            <div className="rounded-xl border border-gold-500/35 bg-gold-100/70 p-3.5 text-xs text-charcoal space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-gold-600">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>Development-Only Authentication Notice</span>
              </div>
              <p className="leading-relaxed text-charcoal-soft">
                Backend API is not connected. Password hashes are never stored in frontend code. Enter any password of at least 8 characters to start a 30-minute in-memory dev session. Do not treat frontend checks as production security.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-forest-700/25 bg-forest-50 p-3.5 text-xs text-forest-900 flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Credentials are verified server-side against a salted password hash with rate limiting and secure `HttpOnly` session cookies.
              </span>
            </div>
          )}

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-charcoal-soft">
                Administrator Password
              </span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Enter admin password (min 8 characters)"
                  className="w-full rounded-lg border border-ivory-border bg-ivory/60 pl-3.5 pr-11 py-2.5 text-sm text-charcoal focus:border-forest-800 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-charcoal-muted hover:text-charcoal cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In to Admin Dashboard'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
