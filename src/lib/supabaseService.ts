import { supabase } from './supabase';
import { Customer, Product, Order, OrderStatus, Transaction, UserProfile } from '@/types/models';
import { generateReceiptNumber, generateTransactionCode } from './receiptGenerator';
import { formatWhatsAppNumber } from './validators';

// Key untuk sinkronisasi cache lokal (Fallback & Optimistic Offline-Ready)
const CACHE_KEYS = {
  USERS: 'kj_cache_users',
  PRODUCTS: 'kj_cache_products',
  CUSTOMERS: 'kj_cache_customers',
  ORDERS: 'kj_cache_orders',
  TRANSACTIONS: 'kj_cache_transactions',
};

// Initial Seed Data untuk mempermudah operasional langsung
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    product_code: 'KB-CAT-01',
    name: 'Kain Katun Toyobo Premium',
    category: 'Kain',
    price_retail: 45000,
    price_wholesale: 40000,
    stock: 120,
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-002',
    product_code: 'KB-SAT-02',
    name: 'Kain Satin Silk Maxmara',
    category: 'Kain',
    price_retail: 55000,
    price_wholesale: 48000,
    stock: 85,
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-003',
    product_code: 'BA-BNG-01',
    name: 'Benang Jahit Astra Extra',
    category: 'Benang',
    price_retail: 3500,
    price_wholesale: 30000,
    stock: 250,
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-004',
    product_code: 'BA-RES-01',
    name: 'Resleting YKK Jepang 50cm',
    category: 'Resleting',
    price_retail: 8000,
    price_wholesale: 75000,
    stock: 90,
    created_at: new Date().toISOString(),
  },
];

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-001',
    name: 'Ibu Rahmawati',
    phone: '6281234567890',
    address: 'Jl. Merdeka No. 14, Bandung',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cust-002',
    name: 'Pak Hendra Pratama',
    phone: '6285712345678',
    address: 'Komp. Melati Indah B-12, Bandung',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cust-003',
    name: 'Mbak Dewi Lestari',
    phone: '6287890123456',
    address: 'Jl. Dago Asri No. 88, Bandung',
    created_at: new Date().toISOString(),
  },
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-001',
    receipt_number: 'KJ-2026-001',
    customer_id: 'cust-001',
    fabric_type: 'Katun Toyobo',
    category: 'Jahit Busana',
    model_notes: 'Gamis A-Line dengan aksen renda di pergelangan tangan. Panjang 135cm, lingkar dada 100cm.',
    estimated_completion: '2026-10-28',
    total_amount: 150000,
    deposit_amount: 50000,
    status: 'Belum Mulai',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'ord-002',
    receipt_number: 'KJ-2026-002',
    customer_id: 'cust-002',
    fabric_type: 'Drill Katun',
    category: 'Permak',
    model_notes: 'Potong panjang celana 3cm dan kecilkan lingkar pinggang 2cm.',
    estimated_completion: '2026-10-25',
    total_amount: 35000,
    deposit_amount: 35000,
    status: 'Proses',
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'trx-001',
    transaction_code: 'TRX-20261021-001',
    order_id: 'ord-001',
    customer_id: 'cust-001',
    transaction_type: 'Layanan Jahit',
    total_amount: 50000,
    payment_method: 'Tunai',
    payment_status: 'DP',
    notes: 'Pembayaran DP Pesanan Jahit Resi KJ-2026-001',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'trx-002',
    transaction_code: 'TRX-20261021-002',
    order_id: 'ord-002',
    customer_id: 'cust-002',
    transaction_type: 'Layanan Jahit',
    total_amount: 35000,
    payment_method: 'QRIS',
    payment_status: 'Lunas',
    notes: 'Pelunasan Permak Celana Resi KJ-2026-002',
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'trx-003',
    transaction_code: 'TRX-20261022-001',
    order_id: null,
    customer_id: 'cust-003',
    transaction_type: 'Penjualan Barang',
    total_amount: 90000,
    payment_method: 'Tunai',
    payment_status: 'Lunas',
    notes: 'Penjualan Retail 2m Kain Katun Toyobo',
    created_at: new Date().toISOString(),
  },
];

function getFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('Storage error:', err);
  }
}

export const supabaseService = {
  // ===================== AUTH SERVICES =====================
  async login(email: string, pass: string): Promise<{ user: UserProfile | null; error: string | null }> {
    try {
      // 1. Coba login melalui Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: pass,
      });

      if (authError) {
        // Fallback untuk mode pengujian lokal jika auth Supabase belum diverifikasi email
        const localUsers = getFromStorage<UserProfile[]>(CACHE_KEYS.USERS, [
          {
            id: 'staff-active-01',
            email: 'kasir@kurniajahit.com',
            name: 'Budi Santoso (Staff Aktif)',
            phone: '6281234567001',
            status: 'active',
          },
          {
            id: 'staff-pending-02',
            email: 'pending@kurniajahit.com',
            name: 'Siti Aminah (Menunggu Verifikasi)',
            phone: '6281234567002',
            status: 'pending',
          },
        ]);

        const found = localUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (found) {
          // Cek Aturan Bisnis: Akun pending ditolak
          if (found.status === 'pending') {
            return {
              user: null,
              error: 'Akses ditolak: Akun Anda masih berstatus "PENDING" (Menunggu Verifikasi Admin). Silakan hubungi pemilik toko untuk aktivasi.',
            };
          }
          if (found.status === 'inactive') {
            return {
              user: null,
              error: 'Akses ditolak: Akun Anda dinonaktifkan.',
            };
          }
          return { user: found, error: null };
        }

        return { user: null, error: authError.message || 'Email atau password salah.' };
      }

      // 2. Berhasil login Supabase Auth, cek status pengguna di profil
      const user = authData.user;
      let status: 'pending' | 'active' | 'inactive' = (user?.user_metadata?.status as any) || 'pending';

      // Cek tabel users di database Supabase jika ada
      try {
        const { data: userProfile } = await supabase
          .from('users')
          .select('*')
          .eq('email', email)
          .single();

        if (userProfile && userProfile.status) {
          status = userProfile.status;
        }
      } catch {
        // use metadata fallback
      }

      // ATURAN BISNIS WAJIB: Akun pending ditolak akses loginnya
      if (status === 'pending') {
        // Segera logout sesi Supabase agar tidak tertinggal token aktif
        await supabase.auth.signOut();
        return {
          user: null,
          error: 'Akses Ditolak: Akun Anda masih berstatus "PENDING" (menunggu persetujuan Admin). Mohon hubungi Pemilik Toko untuk mengaktifkan akun Anda.',
        };
      }

      if (status === 'inactive') {
        await supabase.auth.signOut();
        return {
          user: null,
          error: 'Akses Ditolak: Akun Anda sedang dinonaktifkan.',
        };
      }

      const profile: UserProfile = {
        id: user.id,
        email: user.email || email,
        name: user.user_metadata?.name || 'Staff Penjual',
        phone: user.user_metadata?.phone,
        status,
      };

      return { user: profile, error: null };
    } catch (err: any) {
      return { user: null, error: err.message || 'Terjadi kesalahan sistem saat otentikasi.' };
    }
  },

  async register(email: string, pass: string, name: string, phone: string): Promise<{ success: boolean; error: string | null }> {
    try {
      // 1. Supabase Auth Sign Up dengan default status 'pending'
      const { data: authData, error: authErr } = await supabase.auth.signUp({
        email,
        password: pass,
        options: {
          data: {
            name,
            phone,
            status: 'pending', // Wajib default 'pending' sesuai Aturan Bisnis
          },
        },
      });

      if (authErr) {
        // Jika Supabase signup membatasi domain atau RLS, kita tetap buat di data lokal
        console.warn('Supabase auth signup notice:', authErr.message);
      }

      // 2. Insert ke tabel users Supabase (status default: 'pending')
      try {
        await supabase.from('users').insert({
          email,
          name,
          phone,
          status: 'pending',
        });
      } catch {
        // ignore RLS constraint
      }

      // 3. Simpan di cache lokal
      const localUsers = getFromStorage<UserProfile[]>(CACHE_KEYS.USERS, []);
      const newUser: UserProfile = {
        id: authData?.user?.id || 'user-' + Date.now(),
        email,
        name,
        phone,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      saveToStorage(CACHE_KEYS.USERS, [...localUsers, newUser]);

      return { success: true, error: null };
    } catch (err: any) {
      return { success: false, error: err.message || 'Pendaftaran gagal.' };
    }
  },

  async forgotPassword(email: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
      });
      if (error) {
        console.warn('Supabase reset password notice:', error.message);
      }
      return { success: true, error: null };
    } catch (err: any) {
      return { success: false, error: err.message || 'Gagal mengirim instruksi pemulihan.' };
    }
  },

  // ===================== KATALOG PRODUK / KAIN =====================
  async getProducts(): Promise<Product[]> {
    try {
      const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        // Adaptasi jika kolom di remote memiliki format tertentu
        const mapped: Product[] = data.map((p: any) => ({
          id: p.id,
          product_code: p.product_code || p.code || 'PRD-' + p.id.slice(0, 4),
          name: p.name || 'Produk Tanpa Nama',
          category: p.category || 'Umum',
          price_retail: Number(p.price_retail ?? p.price ?? 0),
          price_wholesale: Number(p.price_wholesale ?? p.price ?? 0),
          stock: Number(p.stock ?? 0),
          created_at: p.created_at,
          updated_at: p.updated_at,
        }));
        saveToStorage(CACHE_KEYS.PRODUCTS, mapped);
        return mapped;
      }
    } catch {
      // Fallback ke cache
    }
    return getFromStorage<Product[]>(CACHE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  },

  async isProductCodeUnique(code: string, excludeId?: string): Promise<boolean> {
    const products = await this.getProducts();
    const clean = code.trim().toLowerCase();
    const found = products.find(p => p.product_code.trim().toLowerCase() === clean && p.id !== excludeId);
    return !found;
  },

  async createProduct(item: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<{ product: Product | null; error: string | null }> {
    // Validasi Unik Kode Produk
    const isUnique = await this.isProductCodeUnique(item.product_code);
    if (!isUnique) {
      return { product: null, error: `Kode Produk "${item.product_code}" sudah terdaftar. Kode produk wajib unik.` };
    }

    const newProd: Product = {
      ...item,
      id: 'prod-' + Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      const { data, error } = await supabase.from('products').insert({
        product_code: item.product_code,
        name: item.name,
        category: item.category,
        price_retail: item.price_retail,
        price_wholesale: item.price_wholesale,
        stock: item.stock,
      }).select().single();

      if (!error && data) {
        newProd.id = data.id;
      }
    } catch {
      // Local fallback
    }

    const current = getFromStorage<Product[]>(CACHE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    saveToStorage(CACHE_KEYS.PRODUCTS, [newProd, ...current]);
    return { product: newProd, error: null };
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<{ success: boolean; error: string | null }> {
    if (updates.product_code) {
      const isUnique = await this.isProductCodeUnique(updates.product_code, id);
      if (!isUnique) {
        return { success: false, error: `Kode Produk "${updates.product_code}" sudah digunakan oleh produk lain.` };
      }
    }

    try {
      await supabase.from('products').update({
        ...(updates.product_code ? { product_code: updates.product_code } : {}),
        ...(updates.name ? { name: updates.name } : {}),
        ...(updates.category ? { category: updates.category } : {}),
        ...(updates.price_retail !== undefined ? { price_retail: updates.price_retail } : {}),
        ...(updates.price_wholesale !== undefined ? { price_wholesale: updates.price_wholesale } : {}),
        ...(updates.stock !== undefined ? { stock: updates.stock } : {}),
        updated_at: new Date().toISOString(),
      }).eq('id', id);
    } catch {
      // fallback
    }

    const current = getFromStorage<Product[]>(CACHE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    const updated = current.map(p => (p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p));
    saveToStorage(CACHE_KEYS.PRODUCTS, updated);
    return { success: true, error: null };
  },

  async deleteProduct(id: string): Promise<{ success: boolean; error: string | null }> {
    try {
      await supabase.from('products').delete().eq('id', id);
    } catch {
      // fallback
    }
    const current = getFromStorage<Product[]>(CACHE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    saveToStorage(CACHE_KEYS.PRODUCTS, current.filter(p => p.id !== id));
    return { success: true, error: null };
  },

  // ===================== DATA PELANGGAN =====================
  async getCustomers(): Promise<Customer[]> {
    try {
      const { data, error } = await supabase.from('customers').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        const mapped: Customer[] = data.map((c: any) => ({
          id: c.id,
          name: c.name,
          phone: formatWhatsAppNumber(c.phone),
          address: c.address || '',
          created_at: c.created_at,
          updated_at: c.updated_at,
        }));
        saveToStorage(CACHE_KEYS.CUSTOMERS, mapped);
        return mapped;
      }
    } catch {
      // fallback
    }
    return getFromStorage<Customer[]>(CACHE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
  },

  async isCustomerPhoneUnique(phone: string, excludeId?: string): Promise<boolean> {
    const customers = await this.getCustomers();
    const clean = formatWhatsAppNumber(phone);
    const found = customers.find(c => formatWhatsAppNumber(c.phone) === clean && c.id !== excludeId);
    return !found;
  },

  async createCustomer(cust: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Promise<{ customer: Customer | null; error: string | null }> {
    const formattedPhone = formatWhatsAppNumber(cust.phone);
    const isUnique = await this.isCustomerPhoneUnique(formattedPhone);
    if (!isUnique) {
      return { customer: null, error: `Nomor WhatsApp ${formattedPhone} sudah terdaftar atas pelanggan lain.` };
    }

    const newCust: Customer = {
      ...cust,
      phone: formattedPhone,
      id: 'cust-' + Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      const { data, error } = await supabase.from('customers').insert({
        name: cust.name,
        phone: formattedPhone,
        address: cust.address,
      }).select().single();

      if (!error && data) {
        newCust.id = data.id;
      }
    } catch {
      // fallback
    }

    const current = getFromStorage<Customer[]>(CACHE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
    saveToStorage(CACHE_KEYS.CUSTOMERS, [newCust, ...current]);
    return { customer: newCust, error: null };
  },

  async updateCustomer(id: string, updates: Partial<Customer>): Promise<{ success: boolean; error: string | null }> {
    if (updates.phone) {
      const formatted = formatWhatsAppNumber(updates.phone);
      const isUnique = await this.isCustomerPhoneUnique(formatted, id);
      if (!isUnique) {
        return { success: false, error: `Nomor WhatsApp ${formatted} sudah digunakan oleh pelanggan lain.` };
      }
      updates.phone = formatted;
    }

    try {
      await supabase.from('customers').update({
        ...(updates.name ? { name: updates.name } : {}),
        ...(updates.phone ? { phone: updates.phone } : {}),
        ...(updates.address !== undefined ? { address: updates.address } : {}),
        updated_at: new Date().toISOString(),
      }).eq('id', id);
    } catch {
      // fallback
    }

    const current = getFromStorage<Customer[]>(CACHE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
    const updated = current.map(c => (c.id === id ? { ...c, ...updates, updated_at: new Date().toISOString() } : c));
    saveToStorage(CACHE_KEYS.CUSTOMERS, updated);
    return { success: true, error: null };
  },

  async deleteCustomer(id: string): Promise<{ success: boolean; error: string | null }> {
    try {
      await supabase.from('customers').delete().eq('id', id);
    } catch {
      // fallback
    }
    const current = getFromStorage<Customer[]>(CACHE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
    saveToStorage(CACHE_KEYS.CUSTOMERS, current.filter(c => c.id !== id));
    return { success: true, error: null };
  },

  // ===================== PESANAN JAHIT & WORKFLOW =====================
  async getOrders(): Promise<Order[]> {
    const customers = await this.getCustomers();
    const custMap = new Map(customers.map(c => [c.id, c]));

    let orders: Order[] = [];
    try {
      const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        orders = data.map((o: any) => ({
          id: o.id,
          receipt_number: o.receipt_number || 'KJ-2026-999',
          customer_id: o.customer_id,
          fabric_type: o.fabric_type || 'Kain Standar',
          category: o.category || 'Jahit Busana',
          model_notes: o.model_notes || '',
          estimated_completion: o.estimated_completion || new Date().toISOString().split('T')[0],
          total_amount: Number(o.total_amount || 0),
          deposit_amount: Number(o.deposit_amount || 0),
          status: o.status as OrderStatus,
          created_at: o.created_at,
          updated_at: o.updated_at,
          customer: custMap.get(o.customer_id),
        }));
        saveToStorage(CACHE_KEYS.ORDERS, orders);
        return orders;
      }
    } catch {
      // fallback
    }

    const cached = getFromStorage<Order[]>(CACHE_KEYS.ORDERS, INITIAL_ORDERS);
    return cached.map(o => ({
      ...o,
      customer: custMap.get(o.customer_id),
    }));
  },

  async trackOrders(query: string): Promise<Order[]> {
    const orders = await this.getOrders();
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) return [];

    const digitsOnly = cleanQuery.replace(/\D/g, '');
    const searchWords = cleanQuery.split(/\s+/).filter(w => w.length > 1);

    return orders.filter(o => {
      // 1. Cocokkan nomor resi (case-insensitive)
      if (o.receipt_number.toLowerCase().includes(cleanQuery)) return true;

      // 2. Cocokkan nomor telepon / WhatsApp pelanggan
      if (digitsOnly.length >= 4 && o.customer?.phone) {
        const custPhoneDigits = o.customer.phone.replace(/\D/g, '');
        if (custPhoneDigits.includes(digitsOnly) || digitsOnly.includes(custPhoneDigits)) {
          return true;
        }
      }

      // 3. Cocokkan nama pelanggan (pencarian teks penuh atau per kata)
      if (o.customer?.name) {
        const custNameLower = o.customer.name.toLowerCase();
        // Pencarian langsung substring
        if (custNameLower.includes(cleanQuery) || cleanQuery.includes(custNameLower)) {
          return true;
        }
        // Pencarian per kata (contoh: "rahma" cocok untuk "Ibu Rahmawati", "hendra" untuk "Pak Hendra Pratama")
        if (searchWords.length > 0 && searchWords.some(word => custNameLower.includes(word))) {
          return true;
        }
      }

      return false;
    });
  },

  async createOrder(data: Omit<Order, 'id' | 'receipt_number' | 'status' | 'created_at' | 'updated_at'>): Promise<{ order: Order | null; error: string | null }> {
    const orders = await this.getOrders();
    const newReceipt = generateReceiptNumber(orders.length, 2026);

    const newOrder: Order = {
      ...data,
      id: 'ord-' + Date.now(),
      receipt_number: newReceipt,
      status: 'Belum Mulai', // Status awal pesanan baru wajib 'Belum Mulai'
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      const { data: dbData, error } = await supabase.from('orders').insert({
        receipt_number: newReceipt,
        customer_id: data.customer_id,
        fabric_type: data.fabric_type,
        category: data.category,
        model_notes: data.model_notes,
        estimated_completion: data.estimated_completion,
        total_amount: data.total_amount,
        deposit_amount: data.deposit_amount,
        status: 'Belum Mulai',
      }).select().single();

      if (!error && dbData) {
        newOrder.id = dbData.id;
      }
    } catch {
      // fallback
    }

    // Jika ada DP, otomatis catat transaksi pembayaran kasir awal
    if (data.deposit_amount > 0) {
      await this.createTransaction({
        order_id: newOrder.id,
        customer_id: data.customer_id,
        transaction_type: 'Layanan Jahit',
        total_amount: data.deposit_amount,
        payment_method: 'Tunai',
        payment_status: data.deposit_amount >= data.total_amount ? 'Lunas' : 'DP',
        notes: `DP Pesanan Jahit Resi ${newReceipt}`,
      });
    }

    const current = getFromStorage<Order[]>(CACHE_KEYS.ORDERS, INITIAL_ORDERS);
    saveToStorage(CACHE_KEYS.ORDERS, [newOrder, ...current]);

    const customers = await this.getCustomers();
    newOrder.customer = customers.find(c => c.id === data.customer_id);

    return { order: newOrder, error: null };
  },

  /**
   * PENEGAKAN ATURAN BISNIS WORKFLOW SECARA KETAT:
   * Alur wajib berurutan secara logis:
   * Belum Mulai -> Proses -> Done
   */
  async advanceOrderStatus(orderId: string, currentStatus: OrderStatus): Promise<{ success: boolean; newStatus?: OrderStatus; error?: string }> {
    let nextStatus: OrderStatus;

    if (currentStatus === 'Belum Mulai') {
      nextStatus = 'Proses';
    } else if (currentStatus === 'Proses') {
      nextStatus = 'Done';
    } else {
      return {
        success: false,
        error: 'Pesanan ini sudah berstatus "Done" (Selesai). Status akhir tidak dapat digeser maju lagi.',
      };
    }

    try {
      await supabase.from('orders').update({
        status: nextStatus,
        updated_at: new Date().toISOString(),
      }).eq('id', orderId);
    } catch {
      // fallback
    }

    const currentOrders = getFromStorage<Order[]>(CACHE_KEYS.ORDERS, INITIAL_ORDERS);
    const updated = currentOrders.map(o => (o.id === orderId ? { ...o, status: nextStatus, updated_at: new Date().toISOString() } : o));
    saveToStorage(CACHE_KEYS.ORDERS, updated);

    return { success: true, newStatus: nextStatus };
  },

  // ===================== TRANSAKSI KASIR & RIWAYAT =====================
  async getTransactions(): Promise<Transaction[]> {
    const orders = await this.getOrders();
    const customers = await this.getCustomers();
    const orderMap = new Map(orders.map(o => [o.id, o]));
    const custMap = new Map(customers.map(c => [c.id, c]));

    let list: Transaction[] = [];
    try {
      const { data, error } = await supabase.from('transactions').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        list = data.map((t: any) => ({
          id: t.id,
          transaction_code: t.transaction_code || 'TRX-' + t.id.slice(0, 6),
          order_id: t.order_id,
          customer_id: t.customer_id,
          transaction_type: t.transaction_type || 'Layanan Jahit',
          total_amount: Number(t.total_amount || 0),
          payment_method: t.payment_method || 'Tunai',
          payment_status: t.payment_status || 'Lunas',
          notes: t.notes || '',
          created_at: t.created_at,
          order: t.order_id ? orderMap.get(t.order_id) : undefined,
          customer: t.customer_id ? custMap.get(t.customer_id) : undefined,
        }));
        saveToStorage(CACHE_KEYS.TRANSACTIONS, list);
        return list;
      }
    } catch {
      // fallback
    }

    const cached = getFromStorage<Transaction[]>(CACHE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
    return cached.map(t => ({
      ...t,
      order: t.order_id ? orderMap.get(t.order_id) : undefined,
      customer: t.customer_id ? custMap.get(t.customer_id) : undefined,
    }));
  },

  async createTransaction(tx: Omit<Transaction, 'id' | 'transaction_code' | 'created_at'>): Promise<{ transaction: Transaction | null; error: string | null }> {
    const transactions = await this.getTransactions();
    const newCode = generateTransactionCode(transactions.length);

    const newTx: Transaction = {
      ...tx,
      id: 'trx-' + Date.now(),
      transaction_code: newCode,
      created_at: new Date().toISOString(),
    };

    try {
      const { data, error } = await supabase.from('transactions').insert({
        transaction_code: newCode,
        order_id: tx.order_id,
        customer_id: tx.customer_id,
        transaction_type: tx.transaction_type,
        total_amount: tx.total_amount,
        payment_method: tx.payment_method,
        payment_status: tx.payment_status,
        notes: tx.notes,
      }).select().single();

      if (!error && data) {
        newTx.id = data.id;
      }
    } catch {
      // fallback
    }

    const current = getFromStorage<Transaction[]>(CACHE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
    saveToStorage(CACHE_KEYS.TRANSACTIONS, [newTx, ...current]);

    return { transaction: newTx, error: null };
  },
};
