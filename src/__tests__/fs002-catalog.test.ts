import { validateCatalogItem } from '../lib/validators';

describe('FS-002: Manajemen Katalog Barang (RQ-004)', () => {
  it('TC-CAT-01: should reject retail price out of range (< 1.000 or > 500.000)', () => {
    // Arrange: price retail = 500 (too low)
    const retailPrice = 500;
    const wholesalePrice = 500;
    const stock = 100;

    // Act
    const result = validateCatalogItem(retailPrice, wholesalePrice, stock);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Harga eceran harus antara Rp 1.000 dan Rp 500.000');
  });

  it('TC-CAT-02: should reject wholesale price out of range (< 1.000)', () => {
    // Arrange: price wholesale = 500
    const retailPrice = 50000;
    const wholesalePrice = 500;
    const stock = 50;

    // Act
    const result = validateCatalogItem(retailPrice, wholesalePrice, stock);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Harga grosir harus antara Rp 1.000 dan Rp 500.000');
  });

  it('TC-CAT-03: should reject wholesale price greater than retail price', () => {
    // Arrange: wholesale 30.000 > retail 20.000
    const retailPrice = 20000;
    const wholesalePrice = 30000;
    const stock = 100;

    // Act
    const result = validateCatalogItem(retailPrice, wholesalePrice, stock);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Harga grosir tidak boleh melebihi harga eceran');
  });

  it('TC-CAT-04: should reject invalid stock (< 0 or > 1.000)', () => {
    // Arrange: stock = -5
    const retailPrice = 50000;
    const wholesalePrice = 45000;
    const stock = -5;

    // Act
    const result = validateCatalogItem(retailPrice, wholesalePrice, stock);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Stok barang harus berada di rentang 0 hingga 1.000 unit');
  });

  it('TC-CAT-05: should accept valid catalog item pricing and stock', () => {
    // Arrange: valid kain katun
    const retailPrice = 75000;
    const wholesalePrice = 65000;
    const stock = 250;

    // Act
    const result = validateCatalogItem(retailPrice, wholesalePrice, stock);

    // Assert
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
