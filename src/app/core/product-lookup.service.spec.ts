import { isValidBarcode, parseOffResponse } from './product-lookup.service';

describe('Open Food Facts parsing', () => {
  it('accepts EAN-8 to GTIN-14 digits only', () => {
    expect(isValidBarcode('40000417')).toBe(true);
    expect(isValidBarcode('3017624010701')).toBe(true);
    expect(isValidBarcode('12345')).toBe(false);
    expect(isValidBarcode('30176240107a1')).toBe(false);
  });

  it('reads name, first brand and image', () => {
    const r = parseOffResponse('3017624010701', {
      status: 1,
      product: { product_name: 'Nutella', brands: 'Ferrero, Nutella', image_small_url: 'https://img/x.jpg' },
    });
    expect(r).toEqual({ kind: 'found', product: { barcode: '3017624010701', name: 'Nutella', brand: 'Ferrero', imageUrl: 'https://img/x.jpg' } });
  });

  it('prefers the English name', () => {
    const r = parseOffResponse('1', { status: 1, product: { product_name: 'Lait', product_name_en: 'Milk' } });
    expect(r.kind === 'found' && r.product.name).toBe('Milk');
  });

  it('treats unknown or nameless products as not found', () => {
    expect(parseOffResponse('1', { status: 0 })).toEqual({ kind: 'not-found' });
    expect(parseOffResponse('1', { status: 1, product: { brands: 'X' } })).toEqual({ kind: 'not-found' });
  });
});
