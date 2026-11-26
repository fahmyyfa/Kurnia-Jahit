/**
 * Generator Nomor Resi dan Kode Transaksi Unik
 * Format Resi: KJ-YYYY-XXX (contoh: KJ-2026-001)
 * Format TRX: TRX-YYYYMMDD-XXX
 */

export const generateReceiptNumber = (existingCount: number, year: number = 2026): string => {
  const nextSeq = existingCount + 1;
  const seqPadded = String(nextSeq).padStart(3, '0');
  return `KJ-${year}-${seqPadded}`;
};

export const generateTransactionCode = (existingCount: number): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const seqPadded = String(existingCount + 1).padStart(3, '0');
  return `TRX-${year}${month}${day}-${seqPadded}`;
};
