/**
 * Validator ketat untuk aturan bisnis Kurnia Jahit (Modul 3 & Modul 4)
 */

export const validatePositiveNumber = (value: number | string, fieldName: string): { valid: boolean; error?: string } => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) {
    return { valid: false, error: `${fieldName} wajib diisi dengan angka valid.` };
  }
  if (num < 0) {
    return { valid: false, error: `${fieldName} tidak boleh bernilai negatif (wajib >= 0).` };
  }
  return { valid: true };
};

export const validateRequiredString = (value: string | undefined | null, fieldName: string, minLength = 1): { valid: boolean; error?: string } => {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: `${fieldName} tidak boleh kosong.` };
  }
  if (value.trim().length < minLength) {
    return { valid: false, error: `${fieldName} minimal ${minLength} karakter.` };
  }
  return { valid: true };
};

export const formatWhatsAppNumber = (raw: string): string => {
  let cleaned = raw.replace(/\D/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1);
  }
  return cleaned;
};

export const validateWhatsApp = (raw: string): { valid: boolean; error?: string; formatted?: string } => {
  if (!raw || raw.trim().length === 0) {
    return { valid: false, error: 'Nomor WhatsApp wajib diisi.' };
  }
  const formatted = formatWhatsAppNumber(raw);
  if (!/^62[0-9]{9,13}$/.test(formatted)) {
    return { valid: false, error: 'Format nomor WhatsApp tidak valid (contoh: 08123456789 atau 628123456789).' };
  }
  return { valid: true, formatted };
};

export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
};

// =========================================================================
// FS-001: Autentikasi Kasir / Petugas (RQ-001)
// =========================================================================
export const validateCashierAuth = (
  email: string,
  password: string,
  status: string = 'active'
): { valid: boolean; error?: string } => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    return { valid: false, error: 'Format email kasir tidak valid.' };
  }
  if (!password || password.length < 6 || password.length > 32) {
    return { valid: false, error: 'Password wajib memiliki panjang antara 6 hingga 32 karakter.' };
  }
  if (status !== 'active') {
    return { valid: false, error: 'Akun staf belum aktif (status pending/suspended ditolak).' };
  }
  return { valid: true };
};

// =========================================================================
// FS-002: Manajemen Katalog Barang (RQ-004)
// =========================================================================
export const validateCatalogItem = (
  retailPrice: number,
  wholesalePrice: number,
  stock: number
): { valid: boolean; error?: string } => {
  if (retailPrice < 1000 || retailPrice > 500000) {
    return { valid: false, error: 'Harga eceran harus antara Rp 1.000 dan Rp 500.000.' };
  }
  if (wholesalePrice < 1000 || wholesalePrice > 500000) {
    return { valid: false, error: 'Harga grosir harus antara Rp 1.000 dan Rp 500.000.' };
  }
  if (wholesalePrice > retailPrice) {
    return { valid: false, error: 'Harga grosir tidak boleh melebihi harga eceran.' };
  }
  if (stock < 0 || stock > 1000) {
    return { valid: false, error: 'Stok barang harus berada di rentang 0 hingga 1.000 unit.' };
  }
  return { valid: true };
};

// =========================================================================
// FS-003: Manajemen Data Pelanggan (RQ-005)
// =========================================================================
export const validateCustomerProfile = (
  name: string,
  phone: string
): { valid: boolean; error?: string; formattedPhone?: string } => {
  const nameVal = validateRequiredString(name, 'Nama pelanggan', 3);
  if (!nameVal.valid) {
    return { valid: false, error: nameVal.error };
  }
  const phoneVal = validateWhatsApp(phone);
  if (!phoneVal.valid) {
    return { valid: false, error: phoneVal.error };
  }
  return { valid: true, formattedPhone: phoneVal.formatted };
};

// =========================================================================
// FS-004: Input Pesanan Jahit (RQ-006)
// =========================================================================
export const validateSewingOrder = (
  totalAmount: number,
  depositAmount: number
): { valid: boolean; error?: string } => {
  if (totalAmount < 10000 || totalAmount > 10000000) {
    return { valid: false, error: 'Total biaya pesanan jahit harus antara Rp 10.000 dan Rp 10.000.000.' };
  }
  if (depositAmount < 0 || depositAmount > 10000000) {
    return { valid: false, error: 'Uang muka (DP) harus antara Rp 0 dan Rp 10.000.000.' };
  }
  if (depositAmount > totalAmount) {
    return { valid: false, error: 'Uang muka (DP) tidak boleh melebihi total biaya pesanan.' };
  }
  return { valid: true };
};

// =========================================================================
// FS-005: Kontrol Alur Progres Jahitan (RQ-007)
// =========================================================================
export const ORDER_STATUS_FLOW = [
  'ANTREAN',
  'DIPOTONG',
  'DIJAHIT',
  'FINISHING',
  'SELESAI',
  'SIAP_AMBIL',
  'SUDAH_DIAMBIL',
] as const;

export const validateProgressTransition = (
  currentStatus: string,
  nextStatus: string
): { valid: boolean; error?: string } => {
  const currentIdx = ORDER_STATUS_FLOW.indexOf(currentStatus as any);
  const nextIdx = ORDER_STATUS_FLOW.indexOf(nextStatus as any);

  if (currentIdx === -1 || nextIdx === -1) {
    return { valid: false, error: 'Status tahapan pesanan jahit tidak dikenali dalam alur produksi.' };
  }
  if (nextIdx !== currentIdx + 1) {
    return {
      valid: false,
      error: `Transisi ilegal: status tidak boleh melompat atau mundur (dari ${currentStatus} ke ${nextStatus}).`,
    };
  }
  return { valid: true };
};

// =========================================================================
// FS-006: Riwayat Transaksi Kasir (RQ-008)
// =========================================================================
export const validatePaymentTransaction = (
  paymentAmount: number,
  remainingBill: number
): { valid: boolean; error?: string } => {
  if (paymentAmount < 1000 || paymentAmount > 25000000) {
    return { valid: false, error: 'Jumlah nominal pembayaran harus antara Rp 1.000 dan Rp 25.000.000.' };
  }
  if (paymentAmount > remainingBill) {
    return { valid: false, error: 'Jumlah pembayaran tidak boleh melebihi sisa tagihan pesanan.' };
  }
  return { valid: true };
};
