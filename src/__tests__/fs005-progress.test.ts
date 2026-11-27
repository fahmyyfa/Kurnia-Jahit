import { validateProgressTransition } from '../lib/validators';

describe('FS-005: Kontrol Alur Progres Jahitan (RQ-007)', () => {
  it('TC-PROG-01: should reject unknown or invalid status string', () => {
    // Arrange
    const currentStatus = 'STATUS_TIDAK_DIKENAL';
    const nextStatus = 'DIPOTONG';

    // Act
    const result = validateProgressTransition(currentStatus, nextStatus);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('tidak dikenali dalam alur produksi');
  });

  it('TC-PROG-02: should reject skipping workflow steps (illegal forward skip)', () => {
    // Arrange: ANTREAN -> SELESAI (melompati DIPOTONG, DIJAHIT, FINISHING)
    const currentStatus = 'ANTREAN';
    const nextStatus = 'SELESAI';

    // Act
    const result = validateProgressTransition(currentStatus, nextStatus);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Transisi ilegal: status tidak boleh melompat atau mundur');
  });

  it('TC-PROG-03: should reject moving backward in workflow (illegal backward transition)', () => {
    // Arrange: DIJAHIT -> ANTREAN (mundur)
    const currentStatus = 'DIJAHIT';
    const nextStatus = 'ANTREAN';

    // Act
    const result = validateProgressTransition(currentStatus, nextStatus);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Transisi ilegal: status tidak boleh melompat atau mundur');
  });

  it('TC-PROG-04: should accept linear step-by-step progress transition', () => {
    // Arrange & Act & Assert for valid forward linear chain
    const step1 = validateProgressTransition('ANTREAN', 'DIPOTONG');
    expect(step1.valid).toBe(true);

    const step2 = validateProgressTransition('DIPOTONG', 'DIJAHIT');
    expect(step2.valid).toBe(true);

    const step3 = validateProgressTransition('DIJAHIT', 'FINISHING');
    expect(step3.valid).toBe(true);

    const step4 = validateProgressTransition('FINISHING', 'SELESAI');
    expect(step4.valid).toBe(true);

    const step5 = validateProgressTransition('SELESAI', 'SIAP_AMBIL');
    expect(step5.valid).toBe(true);

    const step6 = validateProgressTransition('SIAP_AMBIL', 'SUDAH_DIAMBIL');
    expect(step6.valid).toBe(true);
  });
});
