import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { useStore } from '../context/StoreContext';
import { filterProducts, type CatalogSort } from '../lib/catalogUtils';
import type { CategoryId } from '../types/catalog';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';

const VALID_CATEGORIES = new Set<string>(CATEGORIES.map((c) => c.id));

export function ProductsPage() {
  const { products } = useStore();
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const rawCategory = searchParams.get('category') ?? 'all';
  const activeCategory: CategoryId | 'all' = VALID_CATEGORIES.has(rawCategory)
    ? (rawCategory as CategoryId)
    : 'all';
  const query = searchParams.get('q') ?? '';
  const sort = (searchParams.get('sort') as CatalogSort) || 'featured';

  const visibleProducts = useMemo(
    () => products.filter((p) => p.status === 'visible'),
    [products],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: visibleProducts.length };
    for (const p of visibleProducts) {
      counts[p.categoryId] = (counts[p.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [visibleProducts]);

  const filteredProducts = useMemo(
    () =>
      filterProducts(visibleProducts, {
        query,
        categoryId: activeCategory,
        sort,
        publicOnly: true,
      }),
    [visibleProducts, query, activeCategory, sort],
  );

  const activeModalProduct = useMemo(() => {
    if (!slug) return null;
    return visibleProducts.find((p) => p.slug === slug) ?? null;
  }, [slug, visibleProducts]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || (key === 'sort' && value === 'featured')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = Boolean(query.trim() || activeCategory !== 'all' || sort !== 'featured');
  const currentSearchString = searchParams.toString() ? `?${searchParams.toString()}` : '';

  const handleCloseModal = () => {
    navigate(`/products${currentSearchString}`, { replace: false });
  };

  const activeCategoryInfo = activeCategory !== 'all' ? CATEGORY_MAP[activeCategory] : null;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-6 sm:py-8">
      {/* Page Header */}
      <div className="border-b border-border pb-5 mb-6 space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">
            {activeCategoryInfo ? activeCategoryInfo.name : 'Product Catalog'}
          </h1>
          <p className="font-mono text-xs text-ink-muted tabular-nums">
            Showing {filteredProducts.length} of {visibleProducts.length} families
          </p>
        </div>
        <p className="text-sm text-ink-secondary max-w-2xl">
          {activeCategoryInfo
            ? activeCategoryInfo.description
            : 'Search by product family name, SKU code, or size. Open any item to inspect its supplied specification table and add variants to your inquiry list.'}
        </p>
      </div>

      {/* Unknown Slug Alert */}
      {slug && !activeModalProduct && (
        <div className="mb-6 bg-warn-bg border border-warn-border rounded-[4px] p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-warn-text">
          <span>
            No visible product matched <strong className="font-mono">{slug}</strong>. It may have
            been hidden or archived in Demo Admin.
          </span>
          <Link
            to="/products"
            className="text-xs font-semibold underline underline-offset-2 text-ink"
          >
            Return to full catalog
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6 xl:gap-8 items-start">
        {/* Desktop Category Sidebar */}
        <aside className="hidden lg:block sticky top-24 space-y-5">
          <div className="bg-surface border border-border rounded-[4px] overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-subtle/60 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-ink">Categories</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-sun-red-text hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            <ul className="divide-y divide-subtle">
              <li>
                <button
                  type="button"
                  onClick={() => updateParam('category', 'all')}
                  className={[
                    'w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors cursor-pointer',
                    activeCategory === 'all'
                      ? 'bg-sun-indigo-tint text-sun-indigo font-semibold border-l-2 border-sun-indigo'
                      : 'text-ink-secondary hover:bg-canvas hover:text-ink',
                  ].join(' ')}
                >
                  <span>All Products</span>
                  <span className="font-mono text-xs tabular-nums">{categoryCounts.all ?? 0}</span>
                </button>
              </li>
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => updateParam('category', cat.id)}
                    className={[
                      'w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors cursor-pointer',
                      activeCategory === cat.id
                        ? 'bg-sun-indigo-tint text-sun-indigo font-semibold border-l-2 border-sun-indigo'
                        : 'text-ink-secondary hover:bg-canvas hover:text-ink',
                    ].join(' ')}
                  >
                    <span>{cat.name}</span>
                    <span className="font-mono text-xs tabular-nums">
                      {categoryCounts[cat.id] ?? 0}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-surface border border-border rounded-[4px] p-4 space-y-2 text-xs text-ink-secondary leading-relaxed">
            <p className="font-semibold text-ink">Catalog grounding note</p>
            <p>
              Every listing is paired directly with its supplied Excel specification sheet.
              Pricing, stock, and pack units are confirmed upon inquiry.
            </p>
          </div>
        </aside>

        {/* Main Catalog Area */}
        <div className="min-w-0 space-y-5">
          {/* Search + Sort + Mobile Filter Controls */}
          <div className="bg-surface border border-border rounded-[4px] p-3.5 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => updateParam('q', e.target.value)}
                aria-label="Search catalog by product name, SKU code, or size"
                placeholder="Search by product name, SKU code (e.g. 351L-12), or size..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-canvas border border-border-strong rounded-[4px] focus:bg-white focus:border-sun-indigo focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateParam('q', '')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-[4px] border border-border-strong bg-surface text-ink cursor-pointer"
                aria-expanded={mobileFiltersOpen}
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>Categories</span>
              </button>

              <label htmlFor="catalog-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalog-sort"
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="px-3 py-2 text-sm bg-surface border border-border-strong rounded-[4px] text-ink focus:border-sun-indigo focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="name-asc">Sort: Name (A–Z)</option>
                <option value="name-desc">Sort: Name (Z–A)</option>
                <option value="variants-desc">Sort: Most variants</option>
              </select>
            </div>
          </div>

          {/* Mobile Accessible Filter Drawer */}
          {mobileFiltersOpen && (
            <div className="lg:hidden bg-surface border border-border-strong rounded-[4px] p-4 space-y-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-ink">Filter by category</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close category filter"
                  className="text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    updateParam('category', 'all');
                    setMobileFiltersOpen(false);
                  }}
                  className={[
                    'px-3 py-2 text-left text-sm rounded-[4px] border flex justify-between cursor-pointer',
                    activeCategory === 'all'
                      ? 'bg-sun-indigo-tint border-sun-indigo text-sun-indigo font-semibold'
                      : 'border-border text-ink-secondary',
                  ].join(' ')}
                >
                  <span>All Products</span>
                  <span className="font-mono text-xs">{categoryCounts.all ?? 0}</span>
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      updateParam('category', cat.id);
                      setMobileFiltersOpen(false);
                    }}
                    className={[
                      'px-3 py-2 text-left text-sm rounded-[4px] border flex justify-between cursor-pointer',
                      activeCategory === cat.id
                        ? 'bg-sun-indigo-tint border-sun-indigo text-sun-indigo font-semibold'
                        : 'border-border text-ink-secondary',
                    ].join(' ')}
                  >
                    <span>{cat.name}</span>
                    <span className="font-mono text-xs">{categoryCounts[cat.id] ?? 0}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Filter Status Strip */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
              <div className="flex flex-wrap items-center gap-2">
                {activeCategoryInfo && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-sun-indigo-tint text-sun-indigo border border-sun-indigo/25 rounded-[3px] font-medium">
                    <span>Category: {activeCategoryInfo.name}</span>
                    <button
                      type="button"
                      onClick={() => updateParam('category', 'all')}
                      aria-label="Clear category filter"
                      className="hover:text-ink cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {query.trim() && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface text-ink border border-border-strong rounded-[3px] font-medium">
                    <span>Query: “{query.trim()}”</span>
                    <button
                      type="button"
                      onClick={() => updateParam('q', '')}
                      aria-label="Clear search query"
                      className="hover:text-sun-red-text cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-sun-indigo hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset all filters</span>
              </button>
            </div>
          )}

          {/* Product Grid or Clear Empty State */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  linkSearch={currentSearchString}
                />
              ))}
            </div>
          ) : (
            <div className="bg-surface border border-border rounded-[4px] p-10 text-center space-y-4">
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-base font-semibold text-ink">
                  No matching products found
                </h2>
                <p className="text-sm text-ink-secondary">
                  No visible catalog families matched your current search or category filter. Clear
                  your filters or try searching a SKU prefix like{' '}
                  <span className="font-mono text-ink">351</span>,{' '}
                  <span className="font-mono text-ink">414</span>, or{' '}
                  <span className="font-mono text-ink">455</span>.
                </p>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-[4px] bg-sun-indigo text-white hover:bg-sun-indigo-dark transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset all filters</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Deep-linked Quick-View Product Modal */}
      {activeModalProduct && (
        <ProductDetailModal product={activeModalProduct} onClose={handleCloseModal} />
      )}
    </div>
  );
}
