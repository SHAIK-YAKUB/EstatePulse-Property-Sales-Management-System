import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiErrorMessage } from '../utils/formatters';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Support backend dev-mode link /login?resetToken=...
  useEffect(() => {
    const resetToken = searchParams.get('resetToken');
    if (resetToken) {
      navigate(`/reset-password?token=${encodeURIComponent(resetToken)}`, { replace: true });
    }
  }, [searchParams, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      const target = location.state?.from?.pathname || '/dashboard';
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, location.state, navigate]);

  const validate = () => {
    if (!email.trim()) {
      return 'Please enter your email address.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!password) {
      return 'Please enter your password.';
    }
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password, rememberMe });
      toast.success('Welcome back! Signed in successfully.');
      const target = location.state?.from?.pathname || '/dashboard';
      navigate(target, { replace: true });
    } catch (error) {
      const msg = extractApiErrorMessage(error, 'Invalid email or password.');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      {/* Luxury Architectural Real-Estate Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-[28rem] w-[28rem] rounded-full bg-blue-600/20 blur-3xl" />
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.07]"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <path
            d="M0 900V520L140 460V900H0ZM180 900V310L340 240V900H180ZM380 900V410L560 360V900H380ZM600 900V180L790 120V900H600ZM830 900V280L1020 230V900H830ZM1060 900V380L1250 320V900H1060ZM1280 900V470L1440 420V900H1280Z"
            fill="url(#skylineGrad)"
          />
          <defs>
            <linearGradient id="skylineGrad" x1="720" y1="120" x2="720" y2="900" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#0F172A" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="relative z-10 grid w-full max-w-5xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left Brand Showcase */}
        <div className="hidden space-y-6 pr-6 lg:col-span-6 lg:block">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-sky-300">
            <ShieldCheck className="h-4 w-4" />
            Enterprise Real Estate Suite
          </div>
          <h1 className="font-display text-4xl font-bold leading-tight text-white xl:text-5xl">
            Manage Properties, Clients & Revenue in{' '}
            <span className="bg-gradient-to-r from-sky-300 to-blue-400 bg-clip-text text-transparent">
              One Glass Hub
            </span>
          </h1>
          <p className="text-base leading-relaxed text-slate-300">
            Track listings from available to sold, manage buyer relationships, monitor payments, and
            analyze revenue trends in real time.
          </p>
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { label: 'Security', value: 'JWT + BCrypt' },
              { label: 'Database', value: 'MySQL Live' },
              { label: 'Analytics', value: 'Real-Time' },
            ].map((item) => (
              <div key={item.label} className="glass-card rounded-2xl p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">{item.label}</p>
                <p className="mt-1 text-sm font-semibold text-white">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Glassmorphism Login Card */}
        <div className="lg:col-span-6">
          <div className="glass-panel mx-auto w-full max-w-md rounded-3xl p-7 sm:p-9">
            <Link
              to="/"
              className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 transition hover:text-sky-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Public Website
            </Link>
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-sky-500/25">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-white">EstatePulse Admin</h2>
                <p className="text-xs text-slate-400">Sign in to access your workspace</p>
              </div>
            </div>

            {formError && (
              <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label htmlFor="login-email" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@propertysales.com"
                    className="glass-input w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="glass-input w-full rounded-xl py-3 pl-10 pr-11 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-white/20 bg-slate-900 text-sky-500 focus:ring-sky-500/40"
                  />
                  <span>Remember me (7 days)</span>
                </label>

                <Link
                  to="/forgot-password"
                  className="font-medium text-sky-400 transition hover:text-sky-300"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
