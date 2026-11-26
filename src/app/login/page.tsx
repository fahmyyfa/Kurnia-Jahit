'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Scissors, Lock, Mail, AlertCircle, ArrowRight, ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Email dan password wajib diisi.');
      return;
    }

    setIsLoading(true);
    const result = await login(email, password);
    setIsLoading(false);

    if (result.success) {
      router.push('/penjual/orders/progress');
    } else {
      setErrorMessage(result.error || 'Login gagal.');
    }
  };

  const fillQuickAccount = (type: 'active' | 'pending') => {
    if (type === 'active') {
      setEmail('kasir@kurniajahit.com');
      setPassword('password123');
    } else {
      setEmail('pending@kurniajahit.com');
      setPassword('password123');
    }
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center p-3 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-500/20 mb-4">
          <Scissors className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Kurnia Jahit</h2>
        <p className="mt-2 text-sm text-slate-300">
          Portal Operasional Penjual & Kasir Toko
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 shadow-2xl rounded-2xl sm:px-10 border border-slate-100">
          <div className="mb-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-600 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda & Lacak Pesanan</span>
            </Link>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-bold text-slate-900">Masuk ke Akun</h3>
            <p className="text-xs text-slate-500 mt-1">
              Gunakan email terdaftar staf operasional Anda.
            </p>
          </div>

          {errorMessage && (
            <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 border ${
              errorMessage.includes('PENDING') 
                ? 'bg-amber-50 border-amber-200 text-amber-900' 
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}>
              {errorMessage.includes('PENDING') ? (
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="text-xs leading-relaxed font-medium">
                {errorMessage}
              </div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Alamat Email
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staf@kurniajahit.com"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm transition"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Kata Sandi
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-emerald-600 hover:text-emerald-700 hover:underline"
                >
                  Lupa Sandi?
                </Link>
              </div>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg shadow-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Memverifikasi Akun...
                </>
              ) : (
                <>
                  Masuk Sistem Operasional
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Test Demo Helpers */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 text-center">
              Pilihan Akun Uji Coba Aturan Bisnis:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillQuickAccount('active')}
                className="py-1.5 px-2.5 text-xs font-medium bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-md border border-emerald-200 transition text-center"
              >
                Akun Aktif (Diterima)
              </button>
              <button
                type="button"
                onClick={() => fillQuickAccount('pending')}
                className="py-1.5 px-2.5 text-xs font-medium bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-md border border-amber-200 transition text-center"
              >
                Akun Pending (Ditolak)
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-600">
            Belum memiliki akun staf?{' '}
            <Link href="/register" className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline">
              Daftar Staf Baru
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
