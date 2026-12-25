import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export const ADMIN_EMAIL = 'jacysonlogistics@gmail.com';

export interface CustomerProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  return email?.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: CustomerProfile | null;
  authLoading: boolean;
  isAdmin: boolean;
  firstName: string;
  refreshProfile: (userOverride?: User | null) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const loadProfile = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, phone, email')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        // Fallback to metadata in memory if profiles table is temporarily unreadable
        setProfile({
          id: user.id,
          full_name: (user.user_metadata?.full_name as string) ?? null,
          phone: (user.user_metadata?.phone as string) ?? null,
          email: user.email ?? null,
        });
        return;
      }

      if (data) {
        setProfile(data as CustomerProfile);
      } else {
        setProfile({
          id: user.id,
          full_name: (user.user_metadata?.full_name as string) ?? null,
          phone: (user.user_metadata?.phone as string) ?? null,
          email: user.email ?? null,
        });
      }
    } catch {
      setProfile({
        id: user.id,
        full_name: (user.user_metadata?.full_name as string) ?? null,
        phone: (user.user_metadata?.phone as string) ?? null,
        email: user.email ?? null,
      });
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        const currentSession = data.session ?? null;
        setSession(currentSession);
        await loadProfile(currentSession?.user ?? null);
        if (mounted) {
          setAuthLoading(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setSession(null);
          setProfile(null);
          setAuthLoading(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      void loadProfile(nextSession?.user ?? null);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const refreshProfile = useCallback(
    async (userOverride?: User | null) => {
      const targetUser = userOverride ?? session?.user ?? null;
      await loadProfile(targetUser);
    },
    [session, loadProfile]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  }, []);

  const user = session?.user ?? null;
  const isAdmin = isAdminEmail(user?.email);

  const firstName = useMemo(() => {
    const rawName =
      profile?.full_name?.trim() ||
      (user?.user_metadata?.full_name as string | undefined)?.trim() ||
      '';
    if (!rawName) return 'Profile';
    return rawName.split(/\s+/)[0] || 'Profile';
  }, [profile, user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      authLoading,
      isAdmin,
      firstName,
      refreshProfile,
      signOut,
    }),
    [session, user, profile, authLoading, isAdmin, firstName, refreshProfile, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
