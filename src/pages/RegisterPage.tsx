import { useEffect, useState, type FormEvent } from 'react';
import { UserPlus, AlertCircle, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';
import { supabase, getSafeErrorMessage } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { COMPANY, type PageId } from '../data/jacyson';

interface RegisterPageProps {
  onNavigate: (page: PageId) => void;
}

export function RegisterPage({ onNavigate }: RegisterPageProps) {
  const { session, isAdmin, authLoading, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && session) {
      onNavigate(isAdmin ? 'admin' : 'profile');
    }
  }, [authLoading, session, isAdmin, onNavigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setConfirmationMessage(null);

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedPhone || !trimmedEmail || !password) {
      setError('Please fill in Full Name, Phone Number, Email, and Password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
            phone: trimmedPhone,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      const createdUser = data.user;
      if (createdUser) {
        const { error: profileError } = await supabase.from('profiles').upsert(
          {
            id: createdUser.id,
            full_name: trimmedName,
            phone: trimmedPhone,
            email: trimmedEmail,
          },
          { onConflict: 'id' }
        );

        if (profileError && data.session) {
          setError(
            `Account created, but saving profile failed: ${profileError.message}`
          );
          return;
        }
      }

      if (data.session && createdUser) {
        await refreshProfile(createdUser);
        const isUserAdmin =
          trimmedEmail.toLowerCase() === 'jacysonlogistics@gmail.com';
        onNavigate(isUserAdmin ? 'admin' : 'profile');
        return;
      }

      setConfirmationMessage(
        'Your account has been created! Please check your email inbox to confirm your account, then sign in.'
      );
      setPassword('');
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
        <p className="text-sm font-medium">Loading...</p>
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
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Create Account</h1>
              <p className="text-xs text-white/70 mt-0.5">
                {COMPANY.name} customer registration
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

          {confirmationMessage ? (
            <div className="space-y-5">
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-[#BFE6CE] bg-[#EAF7EF] px-4 py-3.5 text-sm text-[#156C39]"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{confirmationMessage}</span>
              </div>
              <a
                href="/login"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('login');
                }}
                className="gold-button w-full inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold"
              >
                Go to Sign In
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="register-full-name"
                  className="block text-xs font-semibold text-[#3A362E] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="register-full-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Adebayo Ogunleye"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="register-phone"
                  className="block text-xs font-semibold text-[#3A362E] mb-1.5"
                >
                  Phone Number *
                </label>
                <input
                  id="register-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 08064212830"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono text-[#0B0B0D] placeholder:text-[#8E887B] placeholder:font-sans focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="block text-xs font-semibold text-[#3A362E] mb-1.5"
                >
                  Email *
                </label>
                <input
                  id="register-email"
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
                  htmlFor="register-password"
                  className="block text-xs font-semibold text-[#3A362E] mb-1.5"
                >
                  Password *
                </label>
                <input
                  id="register-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="gold-button w-full inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold cursor-pointer disabled:opacity-60 mt-2"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          <p className="text-center text-xs text-[#5A5448] pt-2 border-t border-[#EFECE4]">
            Already have an account?{' '}
            <a
              href="/login"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('login');
              }}
              className="font-semibold text-[#80610B] hover:underline"
            >
              Sign In
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
