/**
 * Validator ketat untuk aturan bisnis Kurnia Jahit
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

export const validateRequiredString = (value: string | undefined | null, fieldName: string): { valid: boolean; error?: string } => {
  if (!value || value.trim().length === 0) {
    return { valid: false, error: `${fieldName} tidak boleh kosong.` };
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
