'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { supabaseService } from '@/lib/supabaseService';
import { Order, Product } from '@/types/models';
import { formatRupiah } from '@/lib/validators';
import {
  Scissors,
  Search,
  Package,
  Clock,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  Play,
  User,
  Sparkles,
  AlertCircle,
  LogIn,
  Layers,
  ChevronRight,
  RefreshCw,
  Check,
  BarChart3,
  TrendingUp,
  ShieldCheck,
  Store,
} from 'lucide-react';

export default function HomePage() {
  const { user } = useAuth();

  // Tracking State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [trackedOrders, setTrackedOrders] = useState<Order[] | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Catalog State
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [productSearch, setProductSearch] = useState('');

  const STORE_WA = '6281234567001';

  useEffect(() => {
    const fetchCatalog = async () => {
      setIsLoadingProducts(true);
      const data = await supabaseService.getProducts();
      setProducts(data);
      setIsLoadingProducts(false);
    };
    fetchCatalog();
  }, []);

  const handleTrackSubmit = async (e?: React.FormEvent, directQuery?: string) => {
    if (e) e.preventDefault();
    const query = directQuery !== undefined ? directQuery : searchQuery;
    if (!query.trim()) return;

    setIsSearching(true);
    setHasSearched(true);
    const results = await supabaseService.trackOrders(query);
    setTrackedOrders(results);
    setIsSearching(false);

    // Smooth scroll to results
    const el = document.getElementById('search-results');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickSearch = (val: string) => {
    setSearchQuery(val);
    handleTrackSubmit(undefined, val);
  };

  const categories = ['Semua', ...Array.from(new Set(products.map((p) => p.category)))];

  const filteredProducts = products.filter((p) => {
    const matchCategory = selectedCategory === 'Semua' || p.category === selectedCategory;
    const matchText =
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.product_code.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase());
    return matchCategory && matchText;
  });

  return (
    <div className="min-h-screen bg-[#FBFBFC] text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* ===================== NAVBAR MINIMALIS (SHOPWAVE STYLE) ===================== */}
      <header className="sticky top-0 z-50 bg-[#FBFBFC]/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo Brand */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Scissors className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-950">
              Kurnia<span className="text-blue-600">Jahit</span>
            </span>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#hero" className="text-slate-950 hover:text-blue-600 transition">Beranda</a>
            <a href="#lacak" className="hover:text-blue-600 transition">Lacak Pesanan</a>
            <a href="#katalog" className="hover:text-blue-600 transition">Katalog Bahan</a>
            <a href="#keunggulan" className="hover:text-blue-600 transition">Keunggulan</a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <a
              href={`https://wa.me/${STORE_WA}?text=Halo%20Kurnia%20Jahit,%20saya%20ingin%20konsultasi%20jahitan.`}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition"
            >
              Hubungi Toko
            </a>

            {user && user.status === 'active' ? (
              <Link
                href="/penjual/orders/progress"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 transition"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Dashboard Staf</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login Staf</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ===================== HERO SECTION (DUAL COLUMN + DASHBOARD PREVIEW) ===================== */}
      <section id="hero" className="relative pt-12 pb-20 lg:pt-20 lg:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Headline, Subhead, Dual CTA */}
            <div className="lg:col-span-6 space-y-6 text-left">
              {/* Top Trust Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/60 text-xs font-medium text-slate-700">
                <span className="w-4 h-4 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center">
                  ★
                </span>
                <span>Workshop Jahit & Toko Kain Terpercaya</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.15]">
                Streamline Tailoring, <br className="hidden sm:inline" />
                <span className="text-slate-950">Maximize Quality</span>
              </h1>

              {/* Subtext */}
              <p className="text-base sm:text-lg text-slate-500 leading-relaxed max-w-xl font-normal">
                Kelola pesanan jahit busana, permak pakaian presisi, dan pantau ketersediaan bahan kain berkualitas dengan sistem operasional toko yang transparan dan tepat waktu.
              </p>

              {/* Dual CTA */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#lacak"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-xl shadow-blue-500/25 transition"
                >
                  Lacak Pesanan Saya
                </a>
                <a
                  href="#katalog"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm shadow-sm transition"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-blue-600" />
                  <span>Lihat Katalog Bahan</span>
                </a>
              </div>

              {/* Fast Inline Customer Quick-Finder */}
              <div className="pt-4">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Pencarian Cepat Pelanggan:
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    onClick={() => handleQuickSearch('Ibu Rahmawati')}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-slate-700 font-medium transition shadow-sm flex items-center gap-1.5"
                  >
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    Ibu Rahmawati
                  </button>
                  <button
                    onClick={() => handleQuickSearch('Pak Hendra')}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-slate-700 font-medium transition shadow-sm flex items-center gap-1.5"
                  >
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    Pak Hendra
                  </button>
                  <button
                    onClick={() => handleQuickSearch('KJ-2026-001')}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-slate-700 font-medium transition shadow-sm"
                  >
                    Resi: KJ-2026-001
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Floating SaaS Dashboard Preview (ShopWave Recreation) */}
            <div className="lg:col-span-6 relative">
              {/* Background gradient blur */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-100/50 rounded-full blur-3xl pointer-events-none" />

              <div className="relative p-6 sm:p-8">
                {/* Floating Top Badge: Multiple Orders */}
                <div className="absolute top-0 right-4 sm:right-12 z-20 bg-white px-4 py-2 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-2">
                  <div className="grid grid-cols-2 gap-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">Handle Multi-Order</span>
                </div>

                {/* Floating Store Manager Badge */}
                <div className="absolute top-16 right-0 z-20 flex flex-col items-center">
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold shadow-md mb-1">
                    Store Manager
                  </span>
                  <div className="w-12 h-12 rounded-full border-2 border-white shadow-lg bg-gradient-to-tr from-amber-400 to-amber-200 flex items-center justify-center font-bold text-amber-900 text-sm">
                    KJ
                  </div>
                </div>

                {/* Floating Category Pill */}
                <div className="absolute top-10 left-2 z-20 bg-white px-3.5 py-2 rounded-2xl shadow-md border border-slate-100 flex items-center gap-2.5">
                  <span className="text-base">🧵</span>
                  <div>
                    <span className="text-xs font-bold text-slate-800 block leading-tight">Busana & Permak</span>
                    <span className="text-[10px] text-slate-400">1.2k order selesai</span>
                  </div>
                </div>

                {/* Central Main Analytics & Order Chart Card */}
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-100 relative z-10 max-w-md mx-auto">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                        Aktivitas Workshop Jahit
                      </span>
                      <h4 className="text-lg font-bold text-slate-900">Progres Mingguan</h4>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      +28% Selesai
                    </span>
                  </div>

                  {/* Modern CSS Bar Chart (Purple / Blue Gradient ShopWave Style) */}
                  <div className="h-44 flex items-end justify-between gap-3 px-2 pt-4 border-b border-slate-100 pb-3">
                    {/* Bar 1 */}
                    <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <div className="w-full bg-slate-100 rounded-xl relative overflow-hidden h-32 flex flex-col justify-end">
                        <div className="w-full bg-blue-500 rounded-xl h-20 transition-all duration-500" />
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">Mg 1</span>
                    </div>

                    {/* Bar 2 */}
                    <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <div className="w-full bg-slate-100 rounded-xl relative overflow-hidden h-24 flex flex-col justify-end">
                        <div className="w-full bg-blue-400 rounded-xl h-10 transition-all duration-500" />
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">Mg 2</span>
                    </div>

                    {/* Bar 3 (Active Highlighted) */}
                    <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <div className="w-full bg-slate-100 rounded-xl relative overflow-hidden h-36 flex flex-col justify-end">
                        <div className="w-full bg-indigo-600 rounded-xl h-28 relative shadow-md shadow-indigo-500/30 flex items-start justify-center pt-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-indigo-600">Mg 3</span>
                    </div>

                    {/* Bar 4 */}
                    <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <div className="w-full bg-slate-100 rounded-xl relative overflow-hidden h-28 flex flex-col justify-end">
                        <div className="w-full bg-blue-500 rounded-xl h-16 transition-all duration-500" />
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">Mg 4</span>
                    </div>
                  </div>

                  {/* Bottom Active Order Mini-Snippet */}
                  <div className="mt-4 p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                        KJ
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-900 block leading-tight">
                          Resi KJ-2026-001
                        </span>
                        <span className="text-[11px] text-slate-500">Ibu Rahmawati • Gamis A-Line</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                      Antrean
                    </span>
                  </div>
                </div>

                {/* Floating Bottom Left Avatar Badge */}
                <div className="absolute -bottom-2 left-6 z-20 flex items-center gap-2 bg-white px-3.5 py-2 rounded-2xl shadow-lg border border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                    R
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 block leading-tight">Pelanggan Aktif</span>
                    <span className="text-[10px] text-emerald-600 font-semibold">● Terhubung</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===================== SOCIAL PROOF / TRUST LOGOS ===================== */}
      <section className="py-12 border-y border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-8">
            Dipercaya oleh 5,000+ pelanggan, perancang busana & mitra tekstil terkemuka
          </p>

          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-75 grayscale hover:grayscale-0 transition-all duration-300">
            <span className="font-serif font-black text-xl tracking-wider text-slate-700">TOYOBO</span>
            <span className="font-sans font-black text-lg tracking-widest text-slate-700">YKK ZIPPER</span>
            <span className="font-mono font-bold text-lg text-slate-700">ASTRA THREAD</span>
            <span className="font-serif italic font-bold text-xl text-slate-700">Maxmara Silk</span>
            <span className="font-sans font-black text-lg tracking-tight text-slate-700">BANDUNG TAILOR</span>
          </div>
        </div>
      </section>

      {/* ===================== SECTION: WIDGET LACAK PESANAN REAL-TIME ===================== */}
      <section id="lacak" className="py-20 bg-[#FBFBFC]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block mb-2">
              Layanan Pelacakan Mandiri
            </span>
            <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight">
              Cek Status Jahitan Anda
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Ketik Nama Pelanggan, Nomor Resi, atau Nomor WhatsApp untuk memeriksa posisi jahitan secara real-time.
            </p>
          </div>

          {/* Search Box */}
          <div className="bg-white p-4 sm:p-5 rounded-3xl shadow-xl border border-slate-100 mb-8">
            <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ketik Nama Anda (misal: Rahmawati), No. Resi, atau No. WhatsApp..."
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
                />
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <button
                type="submit"
                disabled={isSearching || !searchQuery.trim()}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition cursor-pointer"
              >
                {isSearching ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Mencari...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Lacak Pesanan</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-400 px-2 pt-2 border-t border-slate-100">
              <span>💡 Bisa cari berdasarkan nama pemesan tanpa harus hafal nomor resi.</span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setTrackedOrders(null);
                    setHasSearched(false);
                  }}
                  className="text-slate-500 hover:text-rose-600 font-semibold"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* SEARCH RESULTS AREA */}
          <div id="search-results">
            {hasSearched && (
              <div>
                {trackedOrders && trackedOrders.length > 0 ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                      <span className="text-xs font-semibold text-slate-500">
                        Ditemukan <strong className="text-slate-900">{trackedOrders.length} pesanan</strong> untuk pencarian &quot;{searchQuery}&quot;
                      </span>
                    </div>

                    {trackedOrders.map((order) => {
                      const sisa = Math.max(0, order.total_amount - order.deposit_amount);
                      const isLunas = sisa === 0;

                      let stepNumber = 1;
                      if (order.status === 'Proses') stepNumber = 2;
                      if (order.status === 'Done') stepNumber = 3;

                      const waMessage = encodeURIComponent(
                        `Halo Kurnia Jahit, saya ingin menanyakan status pesanan jahit dengan Nomor Resi [${order.receipt_number}] atas nama ${order.customer?.name || 'Pelanggan'}.`
                      );

                      return (
                        <div
                          key={order.id}
                          className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden"
                        >
                          {/* Card Header */}
                          <div className="p-6 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold mb-2">
                                <User className="w-3.5 h-3.5" />
                                <span>Pelanggan: {order.customer?.name || 'Pelanggan Toko'}</span>
                              </div>
                              <h3 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                                <span>{order.receipt_number}</span>
                                <span className="text-xs font-normal px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                                  {order.category}
                                </span>
                              </h3>
                              {order.customer?.phone && (
                                <p className="text-xs text-slate-400 mt-1">
                                  WhatsApp: +{order.customer.phone}
                                </p>
                              )}
                            </div>

                            <span
                              className={`px-4 py-1.5 rounded-full text-xs font-bold border flex items-center gap-2 ${
                                order.status === 'Belum Mulai'
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                  : order.status === 'Proses'
                                  ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              }`}
                            >
                              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                              Status: {order.status}
                            </span>
                          </div>

                          {/* Visual Stepper */}
                          <div className="p-6 sm:p-8 bg-slate-50/60 border-b border-slate-100">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
                              Progres Pengerjaan
                            </p>

                            <div className="relative">
                              <div className="absolute top-5 left-8 right-8 h-1 bg-slate-200 -z-0">
                                <div
                                  className="h-full bg-blue-600 transition-all duration-500"
                                  style={{
                                    width: stepNumber === 1 ? '0%' : stepNumber === 2 ? '50%' : '100%',
                                  }}
                                />
                              </div>

                              <div className="grid grid-cols-3 relative z-10 text-center">
                                <div className="flex flex-col items-center">
                                  <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-md transition ${
                                      stepNumber >= 1
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-slate-200 text-slate-500'
                                    }`}
                                  >
                                    {stepNumber > 1 ? <Check className="w-5 h-5" /> : '1'}
                                  </div>
                                  <span className="text-xs font-bold text-slate-900 mt-2">Antrean</span>
                                  <span className="text-[11px] text-slate-500 hidden sm:block">Belum Mulai</span>
                                </div>

                                <div className="flex flex-col items-center">
                                  <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-md transition ${
                                      stepNumber >= 2
                                        ? 'bg-indigo-600 text-white shadow-indigo-500/30'
                                        : 'bg-slate-200 text-slate-500'
                                    }`}
                                  >
                                    {stepNumber > 2 ? (
                                      <Check className="w-5 h-5" />
                                    ) : stepNumber === 2 ? (
                                      <Scissors className="w-4 h-4 animate-bounce" />
                                    ) : (
                                      '2'
                                    )}
                                  </div>
                                  <span className="text-xs font-bold text-slate-900 mt-2">Dikerjakan</span>
                                  <span className="text-[11px] text-slate-500 hidden sm:block">Proses Jahit</span>
                                </div>

                                <div className="flex flex-col items-center">
                                  <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-md transition ${
                                      stepNumber === 3
                                        ? 'bg-emerald-600 text-white shadow-emerald-500/30'
                                        : 'bg-slate-200 text-slate-500'
                                    }`}
                                  >
                                    {stepNumber === 3 ? <CheckCircle2 className="w-5 h-5" /> : '3'}
                                  </div>
                                  <span className="text-xs font-bold text-slate-900 mt-2">Selesai</span>
                                  <span className="text-[11px] text-slate-500 hidden sm:block">Siap Diambil</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Details & Payment Breakdown */}
                          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Rincian Pesanan
                              </h4>
                              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-slate-500">Jenis Kain:</span>
                                  <strong className="text-slate-800">{order.fabric_type}</strong>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-500">Estimasi Selesai:</span>
                                  <strong className="text-blue-600 font-bold">
                                    {new Date(order.estimated_completion).toLocaleDateString('id-ID', {
                                      day: 'numeric',
                                      month: 'long',
                                      year: 'numeric',
                                    })}
                                  </strong>
                                </div>
                                <div>
                                  <span className="text-slate-500 block mb-1">Catatan Pola & Model:</span>
                                  <p className="p-2.5 bg-white rounded-xl border border-slate-200 text-slate-700 leading-relaxed font-normal">
                                    {order.model_notes || 'Tidak ada catatan.'}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-3">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Status Keuangan
                              </h4>
                              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs space-y-2.5">
                                <div className="flex justify-between text-slate-600">
                                  <span>Total Biaya:</span>
                                  <strong className="text-slate-900">{formatRupiah(order.total_amount)}</strong>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                  <span>Uang Muka (DP):</span>
                                  <span className="font-semibold text-emerald-600">
                                    {formatRupiah(order.deposit_amount)}
                                  </span>
                                </div>
                                <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                                  <div>
                                    <span className="font-bold text-slate-900 block">Sisa Pelunasan:</span>
                                    <span className="text-[10px] text-slate-500">
                                      {isLunas ? 'Lunas saat pemesanan' : 'Dibayar saat pengambilan'}
                                    </span>
                                  </div>
                                  <span
                                    className={`text-sm font-black px-2.5 py-1 rounded-lg ${
                                      isLunas ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                                    }`}
                                  >
                                    {isLunas ? 'LUNAS' : formatRupiah(sisa)}
                                  </span>
                                </div>
                              </div>

                              <a
                                href={`https://wa.me/${STORE_WA}?text=${waMessage}`}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition"
                              >
                                <MessageCircle className="w-4 h-4" />
                                <span>Tanya via WhatsApp Toko</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl p-8 text-center border border-slate-200/80 shadow-md max-w-md mx-auto">
                    <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                    <h4 className="font-bold text-sm text-slate-900 mb-1">Pesanan Tidak Ditemukan</h4>
                    <p className="text-xs text-slate-500 mb-4">
                      Tidak ditemukan pesanan dengan nama atau nomor resi &quot;{searchQuery}&quot;. Pastikan nama panggilan atau nomor HP sesuai data saat Anda memesan di toko.
                    </p>
                    <button
                      onClick={() => handleQuickSearch('Ibu Rahmawati')}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                    >
                      Coba Nama: Ibu Rahmawati
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================== SECTION: MARKETSTORE KATALOG BAHAN (VIEW-ONLY) ===================== */}
      <section id="katalog" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block mb-1">
                Katalog Bahan & Alat
              </span>
              <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight">
                Kain & Aksesoris Ready Stock
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Harga eceran, grosir, dan stok fisik di toko Kurnia Jahit selalu tersinkronisasi.
              </p>
            </div>

            {/* Product search box */}
            <div className="relative w-full md:w-72">
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Cari kain, benang, SKU..."
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Product Cards */}
          {isLoadingProducts ? (
            <div className="py-16 text-center text-slate-400">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-2" />
              <p className="text-xs">Memuat katalog toko...</p>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((prod) => {
                const isOutOfStock = prod.stock <= 0;
                const isLowStock = prod.stock > 0 && prod.stock <= 20;

                const inquiryMessage = encodeURIComponent(
                  `Halo Kurnia Jahit, saya ingin menanyakan ketersediaan produk [${prod.name}] (Kode SKU: ${prod.product_code}).`
                );

                return (
                  <div
                    key={prod.id}
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between overflow-hidden group"
                  >
                    <div>
                      <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white text-slate-700 shadow-sm border border-slate-200">
                          {prod.category}
                        </span>

                        {isOutOfStock ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                            Habis
                          </span>
                        ) : isLowStock ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                            Sisa {prod.stock}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            Stok: {prod.stock}
                          </span>
                        )}
                      </div>

                      <div className="p-5">
                        <span className="text-[10px] font-mono text-slate-400 block mb-1">
                          SKU: {prod.product_code}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition leading-snug mb-3">
                          {prod.name}
                        </h3>

                        <div className="space-y-1 pt-2 border-t border-slate-100">
                          <div className="flex items-baseline justify-between">
                            <span className="text-[11px] text-slate-500">Eceran:</span>
                            <span className="text-base font-extrabold text-blue-600">
                              {formatRupiah(prod.price_retail)}
                            </span>
                          </div>
                          {prod.price_wholesale > 0 && (
                            <div className="flex items-baseline justify-between text-[11px] text-slate-400">
                              <span>Grosir:</span>
                              <span className="font-medium">
                                {formatRupiah(prod.price_wholesale)} / pack
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0">
                      <a
                        href={`https://wa.me/${STORE_WA}?text=${inquiryMessage}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 text-xs font-semibold transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Tanya Ketersediaan</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-slate-400">
              <Package className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-medium">Tidak ada produk ditemukan.</p>
            </div>
          )}
        </div>
      </section>

      {/* ===================== SECTION: KEUNGGULAN (CLEAN CARDS) ===================== */}
      <section id="keunggulan" className="py-20 bg-[#FBFBFC] border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block mb-2">
              Standar Kualitas
            </span>
            <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight">
              Mengapa Memilih Kurnia Jahit?
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Kombinasi keahlian tangan penjahit berpengalaman dengan manajemen toko digital.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-7 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5 font-bold">
                01
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">Presisi Ukuran & Pola</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Pembuatan pakaian mengikuti standar ukuran badan yang akurat dengan jahitan obras yang rapi dan kuat.
              </p>
            </div>

            <div className="bg-white p-7 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5 font-bold">
                02
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">Transparansi Progres</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Cek tahapan pesanan kapan saja tanpa repot datang ke toko melalui sistem pelacakan mandiri.
              </p>
            </div>

            <div className="bg-white p-7 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 font-bold">
                03
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">Bahan Siap Pakai</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Menyediakan aneka kain premium, benang, dan resleting YKK berkualitas yang dapat langsung dipadukan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FOOTER MINIMALIS ===================== */}
      <footer className="bg-white border-t border-slate-100 py-12 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
              <Scissors className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-sm">Kurnia Jahit</span>
            <span className="text-slate-300">|</span>
            <span>Workshop & Retail Tekstil</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#hero" className="hover:text-blue-600 transition">Beranda</a>
            <a href="#lacak" className="hover:text-blue-600 transition">Lacak Pesanan</a>
            <a href="#katalog" className="hover:text-blue-600 transition">Katalog</a>
            <Link href="/login" className="text-blue-600 font-bold hover:underline">
              Portal Staf
            </Link>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-6 pt-6 border-t border-slate-100 text-center text-slate-400">
          &copy; 2026 Kurnia Jahit. Desain SaaS Modern terinspirasi ShopWave.
        </div>
      </footer>
    </div>
  );
}
