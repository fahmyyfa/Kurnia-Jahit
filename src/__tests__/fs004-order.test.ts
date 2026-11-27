import { validateSewingOrder } from '../lib/validators';

describe('FS-004: Input Pesanan Jahit Baru (RQ-006)', () => {
  it('TC-ORD-01: should reject total amount below Rp 10.000', () => {
    // Arrange
    const totalAmount = 5000; // < 10.000
    const depositAmount = 0;

    // Act
    const result = validateSewingOrder(totalAmount, depositAmount);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Total biaya pesanan jahit harus antara Rp 10.000 dan Rp 10.000.000');
  });

  it('TC-ORD-02: should reject deposit amount greater than total amount', () => {
    // Arrange: DP 300.000 > Total 200.000
    const totalAmount = 200000;
    const depositAmount = 300000;

    // Act
    const result = validateSewingOrder(totalAmount, depositAmount);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Uang muka (DP) tidak boleh melebihi total biaya pesanan');
  });

  it('TC-ORD-03: should reject negative deposit amount', () => {
    // Arrange
    const totalAmount = 150000;
    const depositAmount = -20000;

    // Act
    const result = validateSewingOrder(totalAmount, depositAmount);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Uang muka (DP) harus antara Rp 0 dan Rp 10.000.000');
  });

  it('TC-ORD-04: should accept valid order with partial deposit', () => {
    // Arrange: Total 500.000, DP 250.000 (50%)
    const totalAmount = 500000;
    const depositAmount = 250000;

    // Act
    const result = validateSewingOrder(totalAmount, depositAmount);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('TC-ORD-05: should accept valid order with full payment upfront (DP = total)', () => {
    // Arrange: Total 350.000, DP 350.000
    const totalAmount = 350000;
    const depositAmount = 350000;

    // Act
    const result = validateSewingOrder(totalAmount, depositAmount);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
