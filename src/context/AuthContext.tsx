'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile } from '@/types/models';
import { supabaseService } from '@/lib/supabaseService';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  checkSession: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => ({ success: false }),
  logout: async () => {},
  checkSession: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  const checkSession = () => {
    try {
      const stored = localStorage.getItem('kj_active_staff');
      if (stored) {
        const parsed: UserProfile = JSON.parse(stored);
        // Validasi aturan bisnis: hanya 'active' yang boleh memiliki sesi
        if (parsed.status === 'active') {
          setUser(parsed);
        } else {
          localStorage.removeItem('kj_active_staff');
          setUser(null);
        }
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    const { user: loggedInUser, error } = await supabaseService.login(email, pass);
    setLoading(false);

    if (error || !loggedInUser) {
      return { success: false, error: error || 'Login gagal.' };
    }

    // Dobel proteksi aturan bisnis: akun pending ditolak
    if (loggedInUser.status === 'pending') {
      return {
        success: false,
        error: 'Akses Ditolak: Akun Anda masih berstatus "PENDING" (menunggu persetujuan Admin). Mohon hubungi Pemilik Toko untuk mengaktifkan akun Anda.',
      };
    }

    setUser(loggedInUser);
    localStorage.setItem('kj_active_staff', JSON.stringify(loggedInUser));
    return { success: true };
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    localStorage.removeItem('kj_active_staff');
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
