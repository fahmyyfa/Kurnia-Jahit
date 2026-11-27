import * as validators from '../lib/validators';
import { validateWhatsApp, validateCustomerProfile } from '../lib/validators';

describe('FS-003: Manajemen Data Pelanggan (RQ-005)', () => {
  describe('Unit Testing: validateWhatsApp (Pre-Lab Analysis)', () => {
    it('TC-01: should return error when WhatsApp input is empty (Covers S1, S2, B1)', () => {
      // Arrange
      const inputRaw = '';

      // Act
      const result = validateWhatsApp(inputRaw);

      // Assert
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Nomor WhatsApp wajib diisi.');
    });

    it('TC-02: should return error when WhatsApp format is invalid or too short (Covers S1, S3, S4, S5, B2, B3)', () => {
      // Arrange
      const inputRaw = '08123'; // 5 digits (invalid)

      // Act
      const result = validateWhatsApp(inputRaw);

      // Assert
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Format nomor WhatsApp tidak valid');
    });

    it('TC-03: should return valid and formatted number for standard Indonesian phone (Covers S1, S3, S4, S6, B2, B4)', () => {
      // Arrange
      const inputRaw = '081234567890'; // 12 digits (valid)

      // Act
      const result = validateWhatsApp(inputRaw);

      // Assert
      expect(result.valid).toBe(true);
      expect(result.formatted).toBe('6281234567890');
      expect(result.error).toBeUndefined();
    });

    it('TC-04: should reject customer profile when name is too short', () => {
      // Arrange
      const name = 'Al'; // < 3 chars
      const phone = '081234567890';

      // Act
      const result = validateCustomerProfile(name, phone);

      // Assert
      expect(result.valid).toBe(false);
      expect(result.error).toContain('minimal 3 karakter');
    });

    it('TC-05: should accept valid customer profile', () => {
      // Arrange
      const name = 'Fahmi Alfaqih';
      const phone = '081234567890';

      // Act
      const result = validateCustomerProfile(name, phone);

      // Assert
      expect(result.valid).toBe(true);
      expect(result.formattedPhone).toBe('6281234567890');
    });

    it('TC-06: should reject customer profile when phone is invalid', () => {
      // Arrange
      const name = 'Fahmi Alfaqih';
      const phone = '081'; // invalid

      // Act
      const result = validateCustomerProfile(name, phone);

      // Assert
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Format nomor WhatsApp tidak valid');
    });

    it('TC-07: should test helper functions (formatRupiah, validatePositiveNumber, validateRequiredString)', () => {
      // formatRupiah
      expect(validators.formatRupiah(50000)).toContain('50.000');

      // validatePositiveNumber
      expect(validators.validatePositiveNumber('abc', 'Harga').valid).toBe(false);
      expect(validators.validatePositiveNumber(-100, 'Harga').valid).toBe(false);
      expect(validators.validatePositiveNumber(5000, 'Harga').valid).toBe(true);

      // validateRequiredString empty
      expect(validators.validateRequiredString('', 'Alamat').valid).toBe(false);
    });
  });

  describe('Test Double 1: Stub Implementation', () => {
    const registerCustomerService = (
      input: { name: string; phone: string },
      validator: (raw: string) => { valid: boolean; formatted?: string }
    ) => {
      const valResult = validator(input.phone);
      if (!valResult.valid) {
        throw new Error('Customer phone invalid');
      }
      return {
        success: true,
        customer: {
          id: 'cust-stub-01',
          name: input.name,
          phone: valResult.formatted,
          status: 'REGISTERED',
        },
      };
    };

    it('should process customer registration using a Stub validator response', () => {
      // Arrange: Stub validator returning predetermined valid format
      const validatorStub = jest.fn((_raw: string) => ({
        valid: true,
        formatted: '628999888777',
      }));

      // Act
      const result = registerCustomerService(
        { name: 'Fahmi Alfaqih', phone: '08999888777' },
        validatorStub
      );

      // Assert
      expect(result.success).toBe(true);
      expect(result.customer.phone).toBe('628999888777');
      expect(validatorStub).toHaveBeenCalledTimes(1);
    });
  });

  describe('Test Double 2: Spy Implementation', () => {
    const processCustomerContact = (phoneRaw: string) => {
      return validators.validateWhatsApp(phoneRaw);
    };

    it('should spy on validateWhatsApp execution and verify invocation arguments', () => {
      // Arrange: create spy
      const spyValidate = jest.spyOn(validators, 'validateWhatsApp');

      // Act
      const serviceResult = processCustomerContact('081299988877');

      // Assert
      expect(spyValidate).toHaveBeenCalledTimes(1);
      expect(spyValidate).toHaveBeenCalledWith('081299988877');
      expect(serviceResult.valid).toBe(true);
      expect(serviceResult.formatted).toBe('6281299988877');

      // Cleanup
      spyValidate.mockRestore();
    });
  });
});
