export type UserStatus = 'pending' | 'active' | 'inactive';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone?: string;
  status: UserStatus;
  created_at?: string;
  updated_at?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string; // Nomor WhatsApp (UNIQUE)
  address?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: string;
  product_code: string; // UNIQUE
  name: string;
  category: string;
  price_retail: number; // Harga eceran / pcs (>= 0)
  price_wholesale: number; // Harga grosir / pack / lusin (>= 0)
  stock: number; // Stok (>= 0)
  created_at?: string;
  updated_at?: string;
}

export type OrderCategory = 'Jahit Busana' | 'Jahit Pinggir' | 'Permak' | 'Lainnya';
export type OrderStatus = 'Belum Mulai' | 'Proses' | 'Done';

export interface Order {
  id: string;
  receipt_number: string; // e.g. KJ-2026-001 (UNIQUE)
  customer_id: string;
  fabric_type: string;
  category: OrderCategory;
  model_notes: string;
  estimated_completion: string; // YYYY-MM-DD
  total_amount: number;
  deposit_amount: number;
  status: OrderStatus;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
  // Join customer details
  customer?: Customer;
}

export type TransactionType = 'Layanan Jahit' | 'Penjualan Barang';
export type PaymentMethod = 'Tunai' | 'QRIS' | 'Transfer Bank';
export type PaymentStatus = 'Lunas' | 'DP' | 'Pending';

export interface Transaction {
  id: string;
  transaction_code: string; // e.g. TRX-20261022-001
  order_id?: string | null;
  customer_id?: string | null;
  transaction_type: TransactionType;
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  notes?: string;
  user_id?: string;
  created_at?: string;
  // Joins
  order?: Order;
  customer?: Customer;
}
