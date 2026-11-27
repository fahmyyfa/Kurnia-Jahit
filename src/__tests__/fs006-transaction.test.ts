import { validatePaymentTransaction } from '../lib/validators';

describe('FS-006: Riwayat Transaksi Kasir (RQ-008)', () => {
  it('TC-TX-01: should reject payment below minimum Rp 1.000', () => {
    // Arrange
    const paymentAmount = 500; // < 1.000
    const remainingBill = 100000;

    // Act
    const result = validatePaymentTransaction(paymentAmount, remainingBill);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('antara Rp 1.000 dan Rp 25.000.000');
  });

  it('TC-TX-02: should reject payment amount exceeding remaining bill', () => {
    // Arrange: bayar 200.000 padahal sisa hutang/tagihan hanya 150.000
    const paymentAmount = 200000;
    const remainingBill = 150000;

    // Act
    const result = validatePaymentTransaction(paymentAmount, remainingBill);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('tidak boleh melebihi sisa tagihan pesanan');
  });

  it('TC-TX-03: should accept partial installment payment', () => {
    // Arrange: bayar 50.000 dari sisa 100.000
    const paymentAmount = 50000;
    const remainingBill = 100000;

    // Act
    const result = validatePaymentTransaction(paymentAmount, remainingBill);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('TC-TX-04: should accept exact full settlement payment', () => {
    // Arrange: bayar 125.000 dari sisa 125.000 (lunas)
    const paymentAmount = 125000;
    const remainingBill = 125000;

    // Act
    const result = validatePaymentTransaction(paymentAmount, remainingBill);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
