import { validateCashierAuth } from '../lib/validators';

describe('FS-001: Autentikasi Kasir / Petugas (RQ-001)', () => {
  it('TC-AUTH-01: should reject invalid email format (negative test)', () => {
    // Arrange
    const email = 'kasir-bukan-email';
    const password = 'password123';
    const status = 'active';

    // Act
    const result = validateCashierAuth(email, password, status);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Format email kasir tidak valid');
  });

  it('TC-AUTH-02: should reject password length less than 6 characters (negative test)', () => {
    // Arrange
    const email = 'kasir@kurniajahit.com';
    const password = '123'; // < 6 chars
    const status = 'active';

    // Act
    const result = validateCashierAuth(email, password, status);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('panjang antara 6 hingga 32 karakter');
  });

  it('TC-AUTH-03: should reject staff with pending or non-active status (negative test)', () => {
    // Arrange
    const email = 'kasir@kurniajahit.com';
    const password = 'password123';
    const status = 'pending';

    // Act
    const result = validateCashierAuth(email, password, status);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Akun staf belum aktif');
  });

  it('TC-AUTH-04: should accept active cashier with valid credentials (positive test)', () => {
    // Arrange
    const email = 'kasir1@kurniajahit.com';
    const password = 'password123';
    const status = 'active';

    // Act
    const result = validateCashierAuth(email, password, status);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
