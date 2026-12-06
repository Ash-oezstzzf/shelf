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

describe('Open Food Facts nutrition facts', () => {
  it('reads the Nutri-Score grade and allergen keys', () => {
    const r = parseOffResponse('1', {
      status: 1,
      product: { product_name: 'Muesli', nutriscore_grade: 'B', allergens_tags: ['en:gluten', 'en:nuts', 'en:gluten', 'fr:lupin'] },
    });
    expect(r.kind === 'found' && r.product.nutriScore).toBe('b');
    expect(r.kind === 'found' && r.product.allergens).toEqual(['gluten', 'nuts', 'lupin']);
  });

  it('ignores grades that are not A to E and empty allergen lists', () => {
    const r = parseOffResponse('1', { status: 1, product: { product_name: 'Water', nutriscore_grade: 'not-applicable', allergens_tags: [] } });
    expect(r.kind === 'found' && r.product.nutriScore).toBeUndefined();
    expect(r.kind === 'found' && r.product.allergens).toBeUndefined();
  });

  it('prefers the German name when the app is in German', () => {
    const r = parseOffResponse('1', { status: 1, product: { product_name: 'Lait', product_name_en: 'Milk', product_name_de: 'Milch' } }, 'de');
    expect(r.kind === 'found' && r.product.name).toBe('Milch');
  });
});
