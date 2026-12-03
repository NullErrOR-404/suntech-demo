import { SEED_PRODUCTS } from '../data/seedCatalog';
import type { CategoryId, ProductFamily, ProductVariant } from '../types/catalog';

const STORAGE_KEY = 'suntech_demo_catalog_v1';

export type CatalogSort = 'featured' | 'name-asc' | 'name-desc' | 'variants-desc';

export interface CatalogFilterOptions {
  query: string;
  categoryId: CategoryId | 'all';
  sort: CatalogSort;
  publicOnly?: boolean;
  needsReviewOnly?: boolean;
  statusFilter?: 'all' | 'visible' | 'draft' | 'archived';
}

export function slugifyTitle(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-');
}

export function productNeedsReview(product: ProductFamily): boolean {
  if (product.dataFlags.length > 0) return true;
  return product.variants.some((v) => Boolean(v.flagNote?.trim()));
}

function hasExplicitUnit(value: string, unit: string): boolean {
  if (!unit) return true;
  const lowerVal = value.toLowerCase();
  const lowerUnit = unit.toLowerCase();
  if (lowerVal.includes(lowerUnit)) return true;
  if (lowerUnit === 'in' && /["”“`']/.test(value)) return true;
  return false;
}

export function formatVariantSpecSummary(
  product: ProductFamily,
  variant: ProductVariant,
): string {
  const parts: string[] = [];
  const sizeLabel = product.sizeLabel || 'Size';
  if (variant.size) {
    const unitSuffix = !hasExplicitUnit(variant.size, product.sizeUnit)
      ? ` ${product.sizeUnit}`
      : '';
    parts.push(`${sizeLabel}: ${variant.size}${unitSuffix}`);
  }
  const maxCols = product.displayMode === 'datasheet' ? 2 : 3;
  const selectedCols = product.columns.slice(0, maxCols);
  const weightCol = product.columns.find((c) => c.key === 'weightKg');
  if (weightCol && !selectedCols.some((c) => c.key === 'weightKg')) {
    selectedCols.push(weightCol);
  }
  for (const col of selectedCols) {
    const val = variant.specs[col.key];
    if (val && val !== '—') {
      const unitSuffix = !hasExplicitUnit(val, col.unit) ? ` ${col.unit}` : '';
      parts.push(`${col.label}: ${val}${unitSuffix}`);
    }
  }
  return parts.join(' | ');
}

export function getProductRangeLabel(product: ProductFamily): string {
  const count = product.variants.length;
  if (count === 1) {
    const v = product.variants[0];
    return v.code ? `Code ${v.code}` : v.size || '1 configuration';
  }
  const first = product.variants[0];
  const last = product.variants[count - 1];
  const unit = !hasExplicitUnit(first.size, product.sizeUnit) ? ` ${product.sizeUnit}` : '';
  if (first.size && last.size && first.size !== last.size) {
    return `${count} variants (${first.size}–${last.size}${unit})`;
  }
  return `${count} variants`;
}

export function filterProducts(
  products: ProductFamily[],
  options: CatalogFilterOptions,
): ProductFamily[] {
  const q = options.query.trim().toLowerCase();

  const matched = products.filter((p) => {
    if (options.publicOnly && p.status !== 'visible') return false;
    if (options.statusFilter && options.statusFilter !== 'all' && p.status !== options.statusFilter) {
      return false;
    }
    if (options.categoryId !== 'all' && p.categoryId !== options.categoryId) return false;
    if (options.needsReviewOnly && !productNeedsReview(p)) return false;

    if (!q) return true;

    if (p.name.toLowerCase().includes(q)) return true;
    if (p.summary.toLowerCase().includes(q)) return true;
    if (p.description.toLowerCase().includes(q)) return true;

    return p.variants.some(
      (v) =>
        v.code.toLowerCase().includes(q) ||
        v.size.toLowerCase().includes(q) ||
        Object.values(v.specs).some((val) => val.toLowerCase().includes(q)),
    );
  });

  return [...matched].sort((a, b) => {
    switch (options.sort) {
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'variants-desc':
        return b.variants.length - a.variants.length || a.name.localeCompare(b.name);
      case 'featured':
      default:
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.name.localeCompare(b.name);
    }
  });
}

export function cloneSeedProducts(): ProductFamily[] {
  return SEED_PRODUCTS.map((p) => ({
    ...p,
    columns: p.columns.map((c) => ({ ...c })),
    variants: p.variants.map((v) => ({ ...v, specs: { ...v.specs } })),
    dataFlags: [...p.dataFlags],
  }));
}

export function loadCatalogFromStorage(): ProductFamily[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneSeedProducts();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return cloneSeedProducts();
    return parsed as ProductFamily[];
  } catch {
    return cloneSeedProducts();
  }
}

export function saveCatalogToStorage(products: ProductFamily[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Browser storage limit reached. Try using a smaller image or removing unused custom uploads.',
    };
  }
}

export function resetCatalogStorage(): ProductFamily[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  return cloneSeedProducts();
}

export function validateProductDraft(draft: {
  name: string;
  categoryId: CategoryId;
  variants: ProductVariant[];
}): string[] {
  const errors: string[] = [];
  if (!draft.name || !draft.name.trim()) {
    errors.push('Product family name is required.');
  }
  if (!draft.categoryId) {
    errors.push('Category selection is required.');
  }
  if (!draft.variants || draft.variants.length === 0) {
    errors.push('At least one variant row is required.');
  } else {
    const emptyRow = draft.variants.find((v) => !v.code.trim() && !v.size.trim());
    if (emptyRow) {
      errors.push('Each variant row must include at least a SKU code or size value.');
    }
  }
  return errors;
}
