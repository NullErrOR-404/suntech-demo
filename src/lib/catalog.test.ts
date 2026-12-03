import { describe, it, expect, beforeEach } from 'vitest';
import { SEED_PRODUCTS } from '../data/seedCatalog';
import {
  filterProducts,
  formatVariantSpecSummary,
  loadCatalogFromStorage,
  saveCatalogToStorage,
  resetCatalogStorage,
  validateProductDraft,
  slugifyTitle,
} from './catalogUtils';

describe('Seed catalog integrity', () => {
  it('contains all 20 Excel-grounded product families with valid images and no fabricated prices', () => {
    expect(SEED_PRODUCTS).toHaveLength(20);
    for (const p of SEED_PRODUCTS) {
      expect(p.sourceWorkbook).toBeTruthy();
      expect(p.imageUrl.startsWith('/assets/products/')).toBe(true);
      expect(p.variants.length).toBeGreaterThan(0);
      expect(p.packagingNote).toBe('');
    }
  });

  it('preserves known raw Excel anomalies with explicit flags', () => {
    const allenMetric = SEED_PRODUCTS.find((p) => p.slug === 'allen-key-metric');
    expect(allenMetric).toBeDefined();
    const dup3513 = allenMetric!.variants.filter((v) => v.code === '351-3');
    expect(dup3513).toHaveLength(2);
    expect(dup3513.every((v) => v.flagNote.toLowerCase().includes('confirm code'))).toBe(true);

    const pump = SEED_PRODUCTS.find((p) => p.slug === 'barrel-rotary-pump');
    expect(pump!.variants[0].specs.flow).toBe('25L / minits');
    expect(pump!.dataFlags.some((f) => f.includes('25L / minits'))).toBe(true);
  });
});

describe('Catalog search, filtering, and sorting', () => {
  it('matches product names, SKU codes, and sizes case-insensitively', () => {
    const byCode = filterProducts(SEED_PRODUCTS, { query: '351l-18', categoryId: 'all', sort: 'featured' });
    expect(byCode.map((p) => p.slug)).toEqual(['allen-key-long-metric']);

    const byName = filterProducts(SEED_PRODUCTS, { query: 'rotary pump', categoryId: 'all', sort: 'featured' });
    expect(byName.map((p) => p.slug)).toEqual(['barrel-rotary-pump']);

    const bySize = filterProducts(SEED_PRODUCTS, { query: 't45', categoryId: 'all', sort: 'featured' });
    expect(bySize.map((p) => p.slug)).toEqual(['allen-keys-torx-long-9-pcs-set']);
  });

  it('filters by category and hides draft/archived items on public view', () => {
    const mutated = SEED_PRODUCTS.map((p) =>
      p.slug === 'bolt-cutter' ? { ...p, status: 'archived' as const } : p,
    );
    const cutting = filterProducts(mutated, {
      query: '',
      categoryId: 'cutting-tools',
      sort: 'name-asc',
      publicOnly: true,
    });
    expect(cutting.map((p) => p.slug)).toEqual(['cable-cutter', 'cable-cutter-long']);
  });

  it('builds readable spec summaries for inquiry items', () => {
    const vice = SEED_PRODUCTS.find((p) => p.slug === 'bench-vices')!;
    const summary = formatVariantSpecSummary(vice, vice.variants[0]);
    expect(summary).toContain('75');
    expect(summary).toContain('5 kg');
  });
});

describe('Catalog storage and validation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists admin edits across reloads and resets cleanly to seed data', () => {
    const modified = SEED_PRODUCTS.map((p) =>
      p.slug === 'bolt-cutter' ? { ...p, name: 'Bolt Cutter Heavy' } : p,
    );
    saveCatalogToStorage(modified);
    const reloaded = loadCatalogFromStorage();
    expect(reloaded.find((p) => p.slug === 'bolt-cutter')?.name).toBe('Bolt Cutter Heavy');

    const reset = resetCatalogStorage();
    expect(reset.find((p) => p.slug === 'bolt-cutter')?.name).toBe('Bolt Cutter');
  });

  it('validates required product name, category, and at least one variant row', () => {
    const invalid = validateProductDraft({
      name: '  ',
      categoryId: '' as never,
      variants: [],
    });
    expect(invalid.length).toBeGreaterThanOrEqual(2);
    expect(slugifyTitle('Heavy Duty Pipe Wrench 18"')).toBe('heavy-duty-pipe-wrench-18');
  });
});
