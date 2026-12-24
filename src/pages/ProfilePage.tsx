import { useEffect, useState, type FormEvent } from 'react';
import {
  User,
  Save,
  LogOut,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { supabase, getSafeErrorMessage } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { type PageId } from '../data/jacyson';

interface ProfilePageProps {
  onNavigate: (page: PageId) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user, session, authLoading, refreshProfile, signOut } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !session) {
      onNavigate('login');
    }
  }, [authLoading, session, onNavigate]);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;

    async function fetchProfile() {
      setLoadingProfile(true);
      setError(null);
      try {
        const { data, error: fetchError } = await supabase
          .from('profiles')
          .select('id, full_name, phone, email')
          .eq('id', user!.id)
          .maybeSingle();

        if (fetchError) {
          throw fetchError;
        }

        if (!active) return;

        setFullName(
          data?.full_name ?? (user!.user_metadata?.full_name as string) ?? ''
        );
        setPhone(
          data?.phone ?? (user!.user_metadata?.phone as string) ?? ''
        );
        setEmail(data?.email ?? user!.email ?? '');
      } catch (err) {
        if (!active) return;
        setError(getSafeErrorMessage(err));
        setFullName((user!.user_metadata?.full_name as string) ?? '');
        setPhone((user!.user_metadata?.phone as string) ?? '');
        setEmail(user!.email ?? '');
      } finally {
        if (active) setLoadingProfile(false);
      }
    }

    fetchProfile();
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError(null);
    setSuccess(null);

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedPhone) {
      setError('Full Name and Phone Number are required.');
      return;
    }

    setSaving(true);
    try {
      const { error: upsertError } = await supabase.from('profiles').upsert(
        {
          id: user.id,
          full_name: trimmedName,
          phone: trimmedPhone,
          email: user.email ?? email,
        },
        { onConflict: 'id' }
      );

      if (upsertError) {
        throw upsertError;
      }

      await supabase.auth.updateUser({
        data: {
          full_name: trimmedName,
          phone: trimmedPhone,
        },
      });

      await refreshProfile(user);
      setSuccess('Your profile has been updated.');
    } catch (err) {
      setError(getSafeErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      onNavigate('home');
    } finally {
      setLoggingOut(false);
    }
  };

  if (authLoading || (!session && !authLoading)) {
    return (
      <div className="min-h-[75vh] bg-[#F7F5F0] flex flex-col items-center justify-center px-4 text-[#4A463E]">
        <Loader2 className="h-7 w-7 animate-spin text-[#80610B] mb-3" />
        <p className="text-sm font-medium">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] bg-[#F7F5F0] py-12 lg:py-16 px-4">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white border border-[#E5DFD2] shadow-lg overflow-hidden">
        <div className="bg-[#0B0B0D] px-6 sm:px-8 py-6 border-b border-[#D4AF37]/30 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] hover:underline cursor-pointer mb-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Website
            </button>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#D4AF37]/15 text-[#D4AF37] shrink-0">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">My Profile</h1>
                <p className="text-xs text-white/70 mt-0.5">{user?.email}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap self-start sm:self-auto"
          >
            {loggingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            Logout
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {loadingProfile ? (
            <div className="flex flex-col items-center justify-center py-12 text-[#5A5448]">
              <Loader2 className="h-6 w-6 animate-spin text-[#80610B] mb-2.5" />
              <p className="text-sm font-medium">Loading your profile from Supabase...</p>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-lg border border-[#BFE6CE] bg-[#EAF7EF] px-4 py-3 text-sm text-[#156C39]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="profile-full-name"
                  className="block text-xs font-semibold text-[#3A362E] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="profile-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-xs font-semibold text-[#3A362E] mb-1.5"
                >
                  Phone Number *
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 08064212830"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="block text-xs font-semibold text-[#3A362E] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  readOnly
                  value={email}
                  className="w-full rounded-lg border border-[#E5DFD2] bg-[#F1EEE7] px-3.5 py-2.5 text-sm text-[#5A5448] cursor-not-allowed"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="gold-button inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
