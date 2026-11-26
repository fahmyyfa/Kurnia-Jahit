import { validateWhatsApp } from '@/lib/validators';

describe('Unit Testing: validateWhatsApp (FS-003 Data Pelanggan)', () => {
  // =========================================================================
  // IMPLEMENTASI UNIT TEST: STATEMENT & BRANCH COVERAGE (Pola AAA)
  // =========================================================================

  test('TC-01: should return error when WhatsApp input is empty (Covers S1, S2, B1)', () => {
    // 1. Arrange
    const rawInput = '';

    // 2. Act
    const result = validateWhatsApp(rawInput);

    // 3. Assert
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Nomor WhatsApp wajib diisi.');
  });

  test('TC-02: should return error when WhatsApp format is invalid or too short (Covers S1, S3, S4, S5, B2, B3)', () => {
    // 1. Arrange
    const rawInput = '08123';

    // 2. Act
    const result = validateWhatsApp(rawInput);

    // 3. Assert
    expect(result.valid).toBe(false);
    expect(result.error).toBe(
      'Format nomor WhatsApp tidak valid (contoh: 08123456789 atau 628123456789).'
    );
  });

  test('TC-03: should return valid and formatted number for standard Indonesian phone number (Covers S1, S3, S4, S6, B2, B4)', () => {
    // 1. Arrange
    const rawInput = '081234567890';

    // 2. Act
    const result = validateWhatsApp(rawInput);

    // 3. Assert
    expect(result.valid).toBe(true);
    expect(result.formatted).toBe('6281234567890');
    expect(result.error).toBeUndefined();
  });

  // =========================================================================
  // IMPLEMENTASI TEST DOUBLE 1: STUB
  // Menggantikan fungsi ketergantungan dengan nilai respons deterministik
  // =========================================================================
  describe('Test Double 1: Stub Implementation', () => {
    test('should process customer registration using a Stub validator response', () => {
      // 1. Arrange
      // Stubbing validator dependency to isolate registration flow from actual regex logic
      const validatorStub = {
        validate: jest.fn().mockReturnValue({
          valid: true,
          formatted: '628999888777',
        }),
      };

      const registerCustomerService = (phoneInput: string, validator: typeof validatorStub) => {
        const check = validator.validate(phoneInput);
        if (!check.valid) {
          return { status: 'FAILED', message: check.error };
        }
        return { status: 'SUCCESS', customerPhone: check.formatted };
      };

      // 2. Act
      const response = registerCustomerService('any-raw-phone', validatorStub);

      // 3. Assert
      expect(response.status).toBe('SUCCESS');
      expect(response.customerPhone).toBe('628999888777');
    });
  });

  // =========================================================================
  // IMPLEMENTASI TEST DOUBLE 2: SPY
  // Memantau pemanggilan fungsi, frekuensi pemanggilan, dan parameter input
  // =========================================================================
  describe('Test Double 2: Spy Implementation', () => {
    test('should spy on validateWhatsApp execution and verify invocation arguments', () => {
      // 1. Arrange
      const customerFormHandler = {
        submitCustomer: (phone: string) => {
          return validateWhatsApp(phone);
        },
      };

      const spySubmit = jest.spyOn(customerFormHandler, 'submitCustomer');

      // 2. Act
      const result = customerFormHandler.submitCustomer('081234567890');

      // 3. Assert
      expect(spySubmit).toHaveBeenCalledTimes(1);
      expect(spySubmit).toHaveBeenCalledWith('081234567890');
      expect(result.valid).toBe(true);
      expect(result.formatted).toBe('6281234567890');

      // Cleanup
      spySubmit.mockRestore();
    });
  });
});
