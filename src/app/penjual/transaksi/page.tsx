'use client';

import React, { useEffect, useState } from 'react';
import { Customer, Order, PaymentMethod, PaymentStatus, Transaction, TransactionType } from '@/types/models';
import { supabaseService } from '@/lib/supabaseService';
import { formatRupiah, validatePositiveNumber, validateRequiredString } from '@/lib/validators';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  DollarSign,
  CreditCard,
  QrCode,
  Banknote,
  CheckCircle2,
  Calendar,
  Layers,
  ShoppingBag,
  Scissors,
  X,
  AlertCircle,
} from 'lucide-react';

const TRANSACTION_TYPES: TransactionType[] = ['Layanan Jahit', 'Penjualan Barang'];
const PAYMENT_METHODS: PaymentMethod[] = ['Tunai', 'QRIS', 'Transfer Bank'];

export default function TransaksiPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('Semua');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [txType, setTxType] = useState<TransactionType>('Layanan Jahit');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Tunai');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Lunas');
  const [notes, setNotes] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    const [txs, ords, custs] = await Promise.all([
      supabaseService.getTransactions(),
      supabaseService.getOrders(),
      supabaseService.getCustomers(),
    ]);
    setTransactions(txs);
    setOrders(ords);
    setCustomers(custs);
    if (ords.length > 0) setSelectedOrderId(ords[0].id);
    if (custs.length > 0) setSelectedCustomerId(custs[0].id);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  const handleOpenModal = () => {
    setTxType('Layanan Jahit');
    setAmount('');
    setPaymentMethod('Tunai');
    setPaymentStatus('Lunas');
    setNotes('');
    setFormError(null);
    setIsModalOpen(true);
  };

  // Auto fill amount when order is selected
  const handleOrderChange = (ordId: string) => {
    setSelectedOrderId(ordId);
    const order = orders.find((o) => o.id === ordId);
    if (order) {
      const remaining = order.total_amount - order.deposit_amount;
      setAmount(remaining > 0 ? remaining.toString() : '0');
      setSelectedCustomerId(order.customer_id);
      setNotes(`Pelunasan pesanan jahit resi ${order.receipt_number}`);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const amountCheck = validatePositiveNumber(amount, 'Nominal Pembayaran');
    if (!amountCheck.valid) return setFormError(amountCheck.error!);

    const numAmount = parseFloat(amount);
    if (numAmount <= 0) {
      setFormError('Nominal pembayaran harus lebih besar dari Rp 0.');
      return;
    }

    setIsSubmitting(true);

    const res = await supabaseService.createTransaction({
      transaction_type: txType,
      order_id: txType === 'Layanan Jahit' ? selectedOrderId || null : null,
      customer_id: selectedCustomerId || null,
      total_amount: numAmount,
      payment_method: paymentMethod,
      payment_status: paymentStatus,
      notes: notes.trim(),
    });

    setIsSubmitting(false);

    if (res.error || !res.transaction) {
      setFormError(res.error || 'Gagal menyimpan transaksi kasir.');
      return;
    }

    showToast(`Transaksi ${res.transaction.transaction_code} sebesar ${formatRupiah(numAmount)} berhasil dicatat.`);
    setIsModalOpen(false);
    await loadData();
  };

  // Summaries
  const totalOmzet = transactions.reduce((acc, t) => acc + t.total_amount, 0);
  const totalJahit = transactions
    .filter((t) => t.transaction_type === 'Layanan Jahit')
    .reduce((acc, t) => acc + t.total_amount, 0);
  const totalRetail = transactions
    .filter((t) => t.transaction_type === 'Penjualan Barang')
    .reduce((acc, t) => acc + t.total_amount, 0);

  const filteredTransactions = transactions.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      t.transaction_code.toLowerCase().includes(q) ||
      (t.notes && t.notes.toLowerCase().includes(q)) ||
      (t.customer && t.customer.name.toLowerCase().includes(q)) ||
      (t.order && t.order.receipt_number.toLowerCase().includes(q));
    const matchType = selectedType === 'Semua' || t.transaction_type === selectedType;
    return matchSearch && matchType;
  });

  return (
    <div className="space-y-6">
      {/* Toast */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-700 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-sm font-medium animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-300" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 mb-1">
            <Receipt className="w-4 h-4" />
            Kasir Operasional Toko
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Riwayat Transaksi & Pembayaran Kasir
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pencatatan pembayaran layanan jahit, uang muka (DP), dan penjualan retail barang/kain harian.
          </p>
        </div>
        <button
          onClick={handleOpenModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          Catat Pembayaran Baru
        </button>
      </div>

      {/* Ringkasan Omzet Hari Ini */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Total Seluruh Penerimaan
            </p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">
              {formatRupiah(totalOmzet)}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-700 rounded-xl">
            <Scissors className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Omzet Layanan Jahit
            </p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">
              {formatRupiah(totalJahit)}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Omzet Penjualan Retail Barang
            </p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">
              {formatRupiah(totalRetail)}
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Pencarian */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode transaksi, resi pesanan, atau nama pelanggan..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2">
          {['Semua', ...TRANSACTION_TYPES].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition ${
                selectedType === type
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Tabel Transaksi */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs">Memuat riwayat transaksi kasir...</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Receipt className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-700">Belum ada riwayat transaksi</p>
            <p className="text-xs text-slate-400 mt-1">
              Catat transaksi pembayaran pertama Anda menggunakan tombol di atas.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Kode Transaksi</th>
                  <th className="py-3.5 px-4">Tanggal & Waktu</th>
                  <th className="py-3.5 px-4">Jenis Transaksi</th>
                  <th className="py-3.5 px-4">Pelanggan / Resi Terkait</th>
                  <th className="py-3.5 px-4">Metode Bayar</th>
                  <th className="py-3.5 px-4 text-right">Nominal</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800 text-xs">
                      {tx.transaction_code}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {tx.created_at ? new Date(tx.created_at).toLocaleString('id-ID') : '-'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          tx.transaction_type === 'Layanan Jahit'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {tx.transaction_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <div className="font-semibold text-slate-900">
                        {tx.customer?.name || 'Tamu / Umum'}
                      </div>
                      {tx.order && (
                        <div className="font-mono text-emerald-700 font-bold mt-0.5">
                          Resi: {tx.order.receipt_number}
                        </div>
                      )}
                      {tx.notes && (
                        <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                          {tx.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md font-medium">
                        {tx.payment_method === 'Tunai' && <Banknote className="w-3.5 h-3.5" />}
                        {tx.payment_method === 'QRIS' && <QrCode className="w-3.5 h-3.5" />}
                        {tx.payment_method === 'Transfer Bank' && <CreditCard className="w-3.5 h-3.5" />}
                        {tx.payment_method}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900 text-sm">
                      {formatRupiah(tx.total_amount)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          tx.payment_status === 'Lunas'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {tx.payment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Input Transaksi Baru */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-400" />
                Catat Transaksi Pembayaran Kasir
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Pilihan Jenis Transaksi */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Jenis Transaksi Kasir *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {TRANSACTION_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTxType(t)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                        txType === t
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Jika Layanan Jahit: Pilih Pesanan */}
              {txType === 'Layanan Jahit' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pilih Nomor Resi Pesanan Jahit *
                  </label>
                  {orders.length === 0 ? (
                    <p className="text-xs text-slate-400">Belum ada data pesanan jahit.</p>
                  ) : (
                    <select
                      value={selectedOrderId}
                      onChange={(e) => handleOrderChange(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Pilih Pesanan Jahit --</option>
                      {orders.map((o) => {
                        const remaining = o.total_amount - o.deposit_amount;
                        return (
                          <option key={o.id} value={o.id}>
                            {o.receipt_number} - {o.customer?.name} ({formatRupiah(o.total_amount)}) [Sisa: {formatRupiah(remaining)}]
                          </option>
                        );
                      })}
                    </select>
                  )}
                </div>
              )}

              {/* Pilihan Pelanggan (Untuk Retail) */}
              {txType === 'Penjualan Barang' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nama Pelanggan (Opsional)
                  </label>
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">-- Tamu / Penjualan Retail Umum --</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} (+{c.phone})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Nominal Pembayaran */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nominal Dibayar (Rp) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Contoh: 50000"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-base font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              {/* Metode Pembayaran & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Metode Pembayaran *
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Status Bayar *
                  </label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Lunas">Lunas</option>
                    <option value="DP">DP (Uang Muka)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Catatan Transaksi
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Pelunasan sisa jahitan kebaya"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Transaksi Kasir'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
