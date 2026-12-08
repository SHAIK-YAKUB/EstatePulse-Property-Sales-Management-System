import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  Mail,
} from 'lucide-react';
import { authApi } from '../api/authApi';
import { useToast } from '../context/ToastContext';
import { extractApiErrorMessage } from '../utils/formatters';

export default function ForgotPasswordPage() {
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const data = await authApi.forgotPassword({ email: email.trim() });
      setResult(data);
      toast.success(data.message || 'Password reset link generated.');
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to process password reset request.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyToken = async () => {
    if (!result?.devResetToken) return;
    await navigator.clipboard.writeText(result.devResetToken);
    toast.info('Reset token copied to clipboard.');
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="glass-panel w-full max-w-md rounded-3xl p-7 sm:p-9">
        <Link
          to="/login"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 transition hover:text-sky-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white">Forgot Password</h1>
            <p className="text-xs text-slate-400">Generate a time-limited reset link</p>
          </div>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="forgot-email" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Account Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@propertysales.com"
                className="glass-input w-full rounded-xl py-3 pl-10 pr-4 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-400 hover:to-blue-500 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Generate Reset Link
          </button>
        </form>

        {result && (
          <div className="mt-6 space-y-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <p className="text-sm text-emerald-100">{result.message}</p>
            </div>

            {result.devResetToken && (
              <div className="space-y-3 border-t border-emerald-400/20 pt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Development Mode Reset Link Ready
                </p>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-xs text-slate-300">
                  <span className="truncate font-mono">{result.devResetToken}</span>
                  <button
                    type="button"
                    onClick={handleCopyToken}
                    className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                    title="Copy token"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/reset-password?token=${encodeURIComponent(result.devResetToken)}`)
                  }
                  className="w-full rounded-xl border border-sky-400/35 bg-sky-500/20 px-4 py-2.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/30"
                >
                  Continue to Reset Password
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
