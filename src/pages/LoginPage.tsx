import { useEffect, useState, type FormEvent } from 'react';
import { LogIn, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import { supabase, getSafeErrorMessage } from '../lib/supabase';
import { isAdminEmail, useAuth } from '../context/AuthContext';
import { COMPANY, type PageId } from '../data/jacyson';

interface LoginPageProps {
  onNavigate: (page: PageId) => void;
}

export function LoginPage({ onNavigate }: LoginPageProps) {
  const { session, isAdmin, authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && session) {
      onNavigate(isAdmin ? 'admin' : 'profile');
    }
  }, [authLoading, session, isAdmin, onNavigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      const signedInEmail = data.user?.email ?? trimmedEmail;
      onNavigate(isAdminEmail(signedInEmail) ? 'admin' : 'profile');
    } catch (err) {
      setError(getSafeErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[75vh] bg-[#F7F5F0] flex flex-col items-center justify-center px-4 text-[#4A463E]">
        <Loader2 className="h-7 w-7 animate-spin text-[#80610B] mb-3" />
        <p className="text-sm font-medium">Checking session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] bg-[#F7F5F0] flex items-center justify-center px-4 py-12 lg:py-16">
      <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DFD2] shadow-lg overflow-hidden">
        <div className="bg-[#0B0B0D] px-7 py-6 border-b border-[#D4AF37]/30 text-white">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] hover:underline cursor-pointer mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </button>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#D4AF37]/15 text-[#D4AF37] shrink-0">
              <LogIn className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Sign In</h1>
              <p className="text-xs text-white/70 mt-0.5">
                Access your {COMPANY.shortName} account
              </p>
            </div>
          </div>
        </div>

        <div className="p-7 space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
            >
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#3A362E] mb-1.5"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#3A362E] mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="gold-button w-full inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold cursor-pointer disabled:opacity-60 mt-1"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-xs text-[#5A5448] pt-2 border-t border-[#EFECE4]">
            New customer?{' '}
            <a
              href="/register"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('register');
              }}
              className="font-semibold text-[#80610B] hover:underline"
            >
              Create an account
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
