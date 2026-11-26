'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Customer, OrderCategory } from '@/types/models';
import { supabaseService } from '@/lib/supabaseService';
import { generateReceiptNumber } from '@/lib/receiptGenerator';
import { formatRupiah, validatePositiveNumber, validateRequiredString, validateWhatsApp } from '@/lib/validators';
import {
  Scissors,
  PlusCircle,
  User,
  Calendar,
  DollarSign,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  MessageCircle,
  Plus,
  Layers,
  X,
} from 'lucide-react';

const ORDER_CATEGORIES: OrderCategory[] = ['Jahit Busana', 'Jahit Pinggir', 'Permak', 'Lainnya'];

function OrderCreateForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCustomerId = searchParams.get('customer_id');

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Auto generated preview resi
  const [previewResi, setPreviewResi] = useState('KJ-2026-001');

  // Form Fields
  const [customerId, setCustomerId] = useState('');
  const [fabricType, setFabricType] = useState('');
  const [category, setCategory] = useState<OrderCategory>(ORDER_CATEGORIES[0]);
  const [modelNotes, setModelNotes] = useState('');
  const [estimatedCompletion, setEstimatedCompletion] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [depositAmount, setDepositAmount] = useState('0');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Success Modal State
  const [createdReceipt, setCreatedReceipt] = useState<string | null>(null);
  const [createdCustomerPhone, setCreatedCustomerPhone] = useState<string | null>(null);
  const [createdCustomerName, setCreatedCustomerName] = useState<string | null>(null);

  // Quick Customer Add Modal
  const [isQuickCustomerOpen, setIsQuickCustomerOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');
  const [quickCustError, setQuickCustError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      const custData = await supabaseService.getCustomers();
      setCustomers(custData);

      const existingOrders = await supabaseService.getOrders();
      setPreviewResi(generateReceiptNumber(existingOrders.length, 2026));

      if (preselectedCustomerId) {
        setCustomerId(preselectedCustomerId);
      } else if (custData.length > 0) {
        setCustomerId(custData[0].id);
      }

      // Default estimasi: 5 hari dari sekarang
      const est = new Date();
      est.setDate(est.getDate() + 5);
      setEstimatedCompletion(est.toISOString().split('T')[0]);

      setIsLoading(false);
    };

    init();
  }, [preselectedCustomerId]);

  const handleQuickCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickCustError(null);

    const nameCheck = validateRequiredString(newCustName, 'Nama Pelanggan');
    if (!nameCheck.valid) return setQuickCustError(nameCheck.error!);

    const waCheck = validateWhatsApp(newCustPhone);
    if (!waCheck.valid) return setQuickCustError(waCheck.error!);

    const res = await supabaseService.createCustomer({
      name: newCustName.trim(),
      phone: waCheck.formatted!,
      address: newCustAddress.trim(),
    });

    if (res.error || !res.customer) {
      setQuickCustError(res.error || 'Gagal menambahkan pelanggan.');
      return;
    }

    // Refresh customers & select the new customer
    const updatedCusts = await supabaseService.getCustomers();
    setCustomers(updatedCusts);
    setCustomerId(res.customer.id);
    setIsQuickCustomerOpen(false);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustAddress('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!customerId) {
      setFormError('Silakan pilih pelanggan terlebih dahulu.');
      return;
    }

    const fabricCheck = validateRequiredString(fabricType, 'Jenis Kain');
    if (!fabricCheck.valid) return setFormError(fabricCheck.error!);

    const estCheck = validateRequiredString(estimatedCompletion, 'Estimasi Selesai');
    if (!estCheck.valid) return setFormError(estCheck.error!);

    const totalCheck = validatePositiveNumber(totalAmount, 'Estimasi Total Biaya');
    if (!totalCheck.valid) return setFormError(totalCheck.error!);

    const depositCheck = validatePositiveNumber(depositAmount, 'Uang Muka / DP');
    if (!depositCheck.valid) return setFormError(depositCheck.error!);

    const totalNum = parseFloat(totalAmount);
    const depositNum = parseFloat(depositAmount || '0');

    if (depositNum > totalNum) {
      setFormError('Uang Muka (DP) tidak boleh lebih besar dari Total Biaya.');
      return;
    }

    setIsSubmitting(true);

    const res = await supabaseService.createOrder({
      customer_id: customerId,
      fabric_type: fabricType.trim(),
      category,
      model_notes: modelNotes.trim(),
      estimated_completion: estimatedCompletion,
      total_amount: totalNum,
      deposit_amount: depositNum,
    });

    setIsSubmitting(false);

    if (res.error || !res.order) {
      setFormError(res.error || 'Gagal menyimpan pesanan jahit.');
      return;
    }

    const activeCust = customers.find((c) => c.id === customerId);
    setCreatedReceipt(res.order.receipt_number);
    setCreatedCustomerName(activeCust?.name || 'Pelanggan');
    setCreatedCustomerPhone(activeCust?.phone || '');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Halaman */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 mb-1">
          <Scissors className="w-4 h-4" />
          Operasional Input Pesanan Masuk
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Form Input Pesanan Jahit Baru
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Pencatatan order jahit, relasi pelanggan, catatan model baju/kain, estimasi tanggal selesai, dan auto-generate nomor resi unik.
        </p>
      </div>

      {formError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-900 text-xs">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Validasi Input Ditolak:</p>
            <p className="mt-0.5">{formError}</p>
          </div>
        </div>
      )}

      {/* Main Form Card */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Banner Nomor Resi Otomatis */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 px-6 py-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
              Nomor Resi Unik Otomatis
            </p>
            <div className="text-xl sm:text-2xl font-mono font-bold tracking-tight text-white flex items-center gap-2 mt-0.5">
              <span>{previewResi}</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full font-sans font-medium">
                Auto Generated
              </span>
            </div>
          </div>
          <div className="text-xs text-slate-300 text-left sm:text-right">
            Status Default: <strong className="text-emerald-400 font-bold">Belum Mulai</strong>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Bagian 1: Relasi Pelanggan */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                1. Pilih Pelanggan Toko *
              </label>
              <button
                type="button"
                onClick={() => setIsQuickCustomerOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Pelanggan Baru Cepat
              </button>
            </div>

            {isLoading ? (
              <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
            ) : customers.length === 0 ? (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-center justify-between">
                <span>Belum ada data pelanggan di toko.</span>
                <button
                  type="button"
                  onClick={() => setIsQuickCustomerOpen(true)}
                  className="px-2.5 py-1 bg-amber-600 text-white rounded-lg font-medium"
                >
                  Tambah Pelanggan
                </button>
              </div>
            ) : (
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — (+{c.phone}) {c.address ? `| ${c.address}` : ''}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Bagian 2: Spesifikasi Order Jahit */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              2. Detail Pesanan & Kain
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jenis Kain / Bahan *
                </label>
                <input
                  type="text"
                  value={fabricType}
                  onChange={(e) => setFabricType(e.target.value)}
                  placeholder="Contoh: Katun Toyobo Navy / Sutra Maxmara"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kategori Layanan *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as OrderCategory)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {ORDER_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Catatan Model, Pola Jahit, & Ukuran Badan
              </label>
              <textarea
                rows={3}
                value={modelNotes}
                onChange={(e) => setModelNotes(e.target.value)}
                placeholder="Contoh: Gamis pesta syari kancing depan. Panjang baju: 135 cm, Lingkar Dada: 102 cm, Panjang Lengan: 56 cm. Minta diselesaikan rapi."
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Estimasi Tanggal Selesai (Target Selesai) *
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={estimatedCompletion}
                  onChange={(e) => setEstimatedCompletion(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Bagian 3: Keuangan & DP */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              3. Biaya Layanan & Pembayaran DP
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estimasi Total Biaya Jahit (Rp) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  placeholder="Contoh: 150000"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Uang Muka / DP Dibayar Sekarang (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Jika ada DP, otomatis dicatat pada riwayat transaksi kasir toko.
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => router.push('/penjual/orders/progress')}
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow-md transition disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Menyimpan Pesanan...
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" />
                  Simpan Pesanan & Terbitkan Resi
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Modal Cepat Tambah Pelanggan Baru */}
      {isQuickCustomerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-400" />
                Tambah Pelanggan Cepat
              </h3>
              <button
                onClick={() => setIsQuickCustomerOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickCustomerSubmit} className="p-6 space-y-4">
              {quickCustError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
                  {quickCustError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nama Pelanggan *
                </label>
                <input
                  type="text"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="Contoh: Ibu Fatimah"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nomor WhatsApp (Wajib Unik) *
                </label>
                <input
                  type="tel"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Alamat
                </label>
                <input
                  type="text"
                  value={newCustAddress}
                  onChange={(e) => setNewCustAddress(e.target.value)}
                  placeholder="Kota / Wilayah"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsQuickCustomerOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm"
                >
                  Simpan & Pilih
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Pesanan Sukses Terbit */}
      {createdReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">
                Pesanan Berhasil Dicatat
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                Nomor Resi: <span className="font-mono text-emerald-700">{createdReceipt}</span>
              </h2>
              <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto">
                Pesanan untuk <strong>{createdCustomerName}</strong> telah masuk ke antrean kerja dengan status awal &ldquo;Belum Mulai&rdquo;.
              </p>

              <div className="space-y-2.5">
                {createdCustomerPhone && (
                  <a
                    href={`https://wa.me/${createdCustomerPhone}?text=Halo%20${encodeURIComponent(
                      createdCustomerName || 'Pelanggan'
                    )},%20pesanan%20jahit%20Anda%20di%20Kurnia%20Jahit%20sudah%20kami%20terima%20dengan%20Nomor%20Resi:%20${createdReceipt}.%20Estimasi%20selesai:%20${estimatedCompletion}.%20Terima%20kasih!`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs rounded-xl border border-emerald-200 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Kirim Notifikasi Resi ke WhatsApp Pelanggan
                  </a>
                )}

                <button
                  onClick={() => router.push('/penjual/orders/progress')}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition"
                >
                  <Layers className="w-4 h-4" />
                  Buka Papan Kontrol Progress Pesanan
                </button>

                <button
                  onClick={() => {
                    setCreatedReceipt(null);
                    setFabricType('');
                    setModelNotes('');
                    setTotalAmount('');
                    setDepositAmount('0');
                  }}
                  className="w-full py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
                >
                  + Buat Pesanan Baru Lagi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderCreatePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Memuat form order...</div>}>
      <OrderCreateForm />
    </Suspense>
  );
}
