import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { supabase } from '../lib/supabase';
import { fetchProfileById } from '../services/lmsApi';
import { User } from '../types';

export class EmailNotConfirmedError extends Error {
  constructor(public email: string) {
    super('EMAIL_NOT_CONFIRMED');
    this.name = 'EmailNotConfirmedError';
  }
}

interface SupabaseContextType {
  supabase: typeof supabase;
  session: Session | null;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  // OTP Reset Password
  sendOtpReset: (email: string) => Promise<void>;
  verifyOtpReset: (email: string, token: string) => Promise<void>;
  completeOtpReset: (newPassword: string) => Promise<void>;
  cancelOtpReset: () => void;
  isOtpVerified: boolean;
  otpEmail: string;
  // Recovery Mode (Deep Link Reset Password)
  isRecoveryMode: boolean;
  resetPassword: (email: string) => Promise<void>;
  completeRecovery: (newPassword: string) => Promise<void>;
  cancelRecovery: () => Promise<void>;
}

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

// Helper to parse query/hash parameter strings
const parseQueryString = (str: string): Record<string, string> => {
  return str.split('&').reduce((acc: Record<string, string>, curr: string) => {
    const [key, value] = curr.split('=');
    if (key) acc[key] = value ?? '';
    return acc;
  }, {});
};

export const SupabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // State untuk alur OTP reset password
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');

  // Flag untuk mencegah auto-login saat OTP reset sedang berjalan
  const isOtpResetInProgress = React.useRef(false);

  // State untuk alur deep link password recovery
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);

  const loadProfile = useCallback(async (userId: string) => {
    const profile = await fetchProfileById(userId);
    setUser(profile);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      // Jangan load profile jika sedang di alur OTP reset
      if (isOtpResetInProgress.current) {
        setLoading(false);
        return;
      }
      setSession(s);
      if (s?.user) {
        loadProfile(s.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      // Jangan load profile jika sedang di alur OTP reset — cegah auto-login
      if (isOtpResetInProgress.current) {
        setSession(s);
        return;
      }
      setSession(s);
      if (s?.user) {
        loadProfile(s.user.id);
      } else {
        setUser(null);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;

    const channel = supabase
      .channel(`profile-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles', filter: `id=eq.${userId}` },
        () => {
          loadProfile(userId);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session?.user?.id, loadProfile]);

  // Deep Link listener untuk alur password recovery
  useEffect(() => {
    const handleDeepLink = async (event: { url: string }) => {
      const url = event.url;
      if (url && url.includes('type=recovery')) {
        // Coba parse hash fragment (#) terlebih dahulu
        const hashPart = url.split('#')[1];
        if (hashPart) {
          const query = parseQueryString(hashPart);
          if (query.access_token && query.refresh_token) {
            await supabase.auth.setSession({
              access_token: query.access_token,
              refresh_token: query.refresh_token,
            });
            setIsRecoveryMode(true);
            return;
          }
        }

        // Fallback: parse query parameters (?)
        const queryPart = url.split('?')[1];
        if (queryPart) {
          const query = parseQueryString(queryPart);
          if (query.access_token && query.refresh_token) {
            await supabase.auth.setSession({
              access_token: query.access_token,
              refresh_token: query.refresh_token,
            });
            setIsRecoveryMode(true);
            return;
          }
        }
      }
    };

    const subscription = Linking.addEventListener('url', handleDeepLink);

    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink({ url });
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) {
      const msg = error.message.toLowerCase();
      if (
        msg.includes('email not confirmed') ||
        msg.includes('email_not_confirmed') ||
        msg.includes('confirmation')
      ) {
        throw new EmailNotConfirmedError(email.trim().toLowerCase());
      }
      if (msg.includes('email_provider_disabled') || msg.includes('email logins are disabled')) {
        throw new Error(
          'Login email BELUM AKTIF di Supabase.\n\n' +
            '1. Buka: supabase.com/dashboard/project/fmjbthekjxsyrdlkrlrg/auth/providers\n' +
            '2. Email → aktifkan (Enable)\n' +
            '3. Save → reload app → coba login lagi'
        );
      }
      if (msg.includes('invalid login credentials')) {
        throw new Error('Email atau password salah. Pastikan email dan password yang dimasukkan benar.');
      }
      throw error;
    }
    if (data.user) {
      const profile = await fetchProfileById(data.user.id);
      if (!profile) {
        await supabase.auth.signOut();
        throw new Error('Profil user tidak ditemukan di database. Hubungi admin.');
      }
      setUser(profile);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  const refreshProfile = async () => {
    if (session?.user) await loadProfile(session.user.id);
  };

  // Langkah 1: Kirim OTP ke email
  const sendOtpReset = async (email: string) => {
    // Aktifkan flag agar sesi OTP tidak trigger auto-login
    isOtpResetInProgress.current = true;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { shouldCreateUser: false },
    });
    if (error) {
      isOtpResetInProgress.current = false;
      if (error.message.toLowerCase().includes('user not found') ||
          error.message.toLowerCase().includes('no user found')) {
        throw new Error('Email tidak terdaftar. Periksa kembali email Anda.');
      }
      throw new Error(error.message);
    }
    setOtpEmail(email.trim().toLowerCase());
  };

  // Langkah 2: Verifikasi kode OTP yang diketik user
  const verifyOtpReset = async (email: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: token.trim(),
      type: 'email',
    });
    if (error) {
      if (error.message.toLowerCase().includes('invalid') ||
          error.message.toLowerCase().includes('expired')) {
        throw new Error('Kode OTP salah atau sudah kadaluarsa. Coba kirim ulang.');
      }
      throw new Error(error.message);
    }
    // Flag tetap aktif — user belum boleh masuk sampai ganti password
    setIsOtpVerified(true);
  };

  // Langkah 3: Simpan password baru (hanya boleh dipanggil setelah OTP verified)
  const completeOtpReset = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      throw new Error(error.message);
    }
    // Reset semua state OTP dan flag
    isOtpResetInProgress.current = false;
    setIsOtpVerified(false);
    setOtpEmail('');
    // Logout agar user login ulang dengan password baru
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  // Batalkan alur OTP reset
  const cancelOtpReset = () => {
    isOtpResetInProgress.current = false;
    setIsOtpVerified(false);
    setOtpEmail('');
    // Pastikan sign out agar sesi OTP tidak menggantung (fire-and-forget intentional)
    void supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  // Alur deep link reset password
  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: 'lmsapp://reset-password?type=recovery',
    });
    if (error) {
      throw new Error(error.message);
    }
  };

  const completeRecovery = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      throw new Error(error.message);
    }
    setIsRecoveryMode(false);
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  const cancelRecovery = async () => {
    setIsRecoveryMode(false);
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  return (
    <SupabaseContext.Provider
      value={{
        supabase, session, user, loading, login, logout, refreshProfile,
        sendOtpReset, verifyOtpReset, completeOtpReset, cancelOtpReset,
        isOtpVerified, otpEmail,
        isRecoveryMode, resetPassword, completeRecovery, cancelRecovery,
      }}
    >
      {children}
    </SupabaseContext.Provider>
  );
};

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
};

