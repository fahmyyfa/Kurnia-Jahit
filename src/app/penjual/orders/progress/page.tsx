'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Order, OrderStatus } from '@/types/models';
import { supabaseService } from '@/lib/supabaseService';
import { formatRupiah } from '@/lib/validators';
import {
  Layers,
  ArrowRight,
  Clock,
  CheckCircle2,
  Calendar,
  User,
  Scissors,
  Search,
  PlusCircle,
  AlertCircle,
  MessageCircle,
  Receipt,
  Sparkles,
} from 'lucide-react';

const STATUS_COLUMNS: {
  status: OrderStatus;
  title: string;
  badgeClass: string;
  dotColor: string;
}[] = [
  {
    status: 'Belum Mulai',
    title: '1. Belum Mulai (Antrean)',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotColor: 'bg-amber-500',
  },
  {
    status: 'Proses',
    title: '2. Sedang Dikerjakan (Proses)',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    dotColor: 'bg-blue-500',
  },
  {
    status: 'Done',
    title: '3. Selesai (Done)',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotColor: 'bg-emerald-500',
  },
];

export default function OrderProgressPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [alertNotice, setAlertNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadOrders = async () => {
    setIsLoading(true);
    const data = await supabaseService.getOrders();
    setOrders(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleAdvanceStatus = async (order: Order) => {
    setUpdatingId(order.id);
    setAlertNotice(null);

    // Memanggil business logic yang memastikan alur wajib berurutan
    const res = await supabaseService.advanceOrderStatus(order.id, order.status);

    setUpdatingId(null);

    if (res.error || !res.success) {
      setAlertNotice({
        type: 'error',
        message: res.error || 'Perubahan status pesanan ditolak.',
      });
      return;
    }

    setAlertNotice({
      type: 'success',
      message: `Pesanan [${order.receipt_number}] berhasil digeser statusnya menjadi "${res.newStatus}".`,
    });

    await loadOrders();
  };

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    return (
      o.receipt_number.toLowerCase().includes(q) ||
      (o.customer && o.customer.name.toLowerCase().includes(q)) ||
      o.fabric_type.toLowerCase().includes(q) ||
      o.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Alert Notice */}
      {alertNotice && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-xs font-semibold ${
            alertNotice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {alertNotice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{alertNotice.message}</span>
          </div>
          <button
            onClick={() => setAlertNotice(null)}
            className="text-slate-400 hover:text-slate-700 ml-4"
          >
            &times;
          </button>
        </div>
      )}

      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 mb-1">
            <Layers className="w-4 h-4" />
            Workflow State Machine
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Papan Kontrol Progress Pesanan Jahit
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Transisi alur kerja bertahap secara berurutan:{' '}
            <strong className="text-amber-700">Belum Mulai</strong> &rarr;{' '}
            <strong className="text-blue-700">Proses</strong> &rarr;{' '}
            <strong className="text-emerald-700">Done</strong>.
          </p>
        </div>
        <Link
          href="/penjual/orders/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow-md transition"
        >
          <PlusCircle className="w-4 h-4" />
          Input Pesanan Baru
        </Link>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor resi (KJ-2026-...), nama pelanggan, atau jenis kain..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="text-xs text-slate-500 hidden md:block">
          Total Antrean: <strong className="text-slate-900">{orders.length} pesanan</strong>
        </div>
      </div>

      {/* 3-Column Kanban Workflow Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {STATUS_COLUMNS.map((col) => {
          const columnOrders = filteredOrders.filter((o) => o.status === col.status);

          return (
            <div
              key={col.status}
              className="bg-slate-100/90 rounded-2xl p-4 border border-slate-200/80 flex flex-col min-h-[600px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${col.dotColor}`} />
                  <h2 className="font-bold text-sm text-slate-800">{col.title}</h2>
                </div>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                  {columnOrders.length}
                </span>
              </div>

              {/* Order Cards List */}
              <div className="space-y-3 flex-1 overflow-y-auto">
                {isLoading ? (
                  <div className="p-8 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-xs">Memuat antrean...</p>
                  </div>
                ) : columnOrders.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                    Tidak ada pesanan pada tahap ini.
                  </div>
                ) : (
                  columnOrders.map((order) => {
                    const isDueSoon =
                      new Date(order.estimated_completion).getTime() - Date.now() <
                      86400000 * 2;
                    const remainingBalance = order.total_amount - order.deposit_amount;

                    return (
                      <div
                        key={order.id}
                        className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 hover:shadow-md transition space-y-3"
                      >
                        {/* Resi & Category */}
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono font-bold text-xs bg-slate-900 text-white px-2.5 py-1 rounded-lg">
                            {order.receipt_number}
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                            {order.category}
                          </span>
                        </div>

                        {/* Customer Info */}
                        <div className="text-xs">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span>{order.customer?.name || 'Pelanggan Toko'}</span>
                          </div>
                          {order.customer?.phone && (
                            <p className="text-[11px] text-slate-500 ml-5">
                              +{order.customer.phone}
                            </p>
                          )}
                        </div>

                        {/* Fabric & Model Notes */}
                        <div className="p-2.5 bg-slate-50 rounded-lg text-xs space-y-1">
                          <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                            <Scissors className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{order.fabric_type}</span>
                          </div>
                          {order.model_notes && (
                            <p className="text-slate-600 text-[11px] leading-relaxed line-clamp-3">
                              {order.model_notes}
                            </p>
                          )}
                        </div>

                        {/* Financials & Deadline */}
                        <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Total Biaya</span>
                            <span className="font-bold text-slate-900">
                              {formatRupiah(order.total_amount)}
                            </span>
                            {remainingBalance > 0 ? (
                              <span className="text-[10px] text-rose-600 font-semibold block">
                                Sisa: {formatRupiah(remainingBalance)}
                              </span>
                            ) : (
                              <span className="text-[10px] text-emerald-600 font-semibold block">
                                Lunas
                              </span>
                            )}
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block">Target Selesai</span>
                            <span
                              className={`font-semibold inline-flex items-center gap-1 ${
                                isDueSoon ? 'text-amber-600 font-bold' : 'text-slate-700'
                              }`}
                            >
                              <Calendar className="w-3 h-3" />
                              {order.estimated_completion}
                            </span>
                          </div>
                        </div>

                        {/* Workflow Action Controls */}
                        <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                          {order.status === 'Belum Mulai' && (
                            <button
                              onClick={() => handleAdvanceStatus(order)}
                              disabled={updatingId === order.id}
                              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-sm transition disabled:opacity-50"
                            >
                              {updatingId === order.id ? (
                                'Memperbarui...'
                              ) : (
                                <>
                                  <span>Mulai Pengerjaan</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                          )}

                          {order.status === 'Proses' && (
                            <button
                              onClick={() => handleAdvanceStatus(order)}
                              disabled={updatingId === order.id}
                              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg shadow-sm transition disabled:opacity-50"
                            >
                              {updatingId === order.id ? (
                                'Memperbarui...'
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Tandai Selesai (Done)</span>
                                </>
                              )}
                            </button>
                          )}

                          {order.status === 'Done' && (
                            <div className="w-full flex items-center justify-between text-xs">
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-1 rounded-md">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Jahitan Siap Diambil
                              </span>
                              {order.customer?.phone && (
                                <a
                                  href={`https://wa.me/${order.customer.phone}?text=Halo%20${encodeURIComponent(
                                    order.customer.name
                                  )},%20pesanan%20jahit%20Anda%20dengan%20Resi%20${order.receipt_number}%20sudah%20SELESAI%20dan%20siap%20diambil%20di%20Kurnia%20Jahit.%20Terima%20kasih!`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg"
                                  title="Kabari Pelanggan via WhatsApp"
                                >
                                  <MessageCircle className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
