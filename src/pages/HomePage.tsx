import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, MapPin, Search } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { useStore } from '../context/StoreContext';
import { filterProducts, getProductRangeLabel } from '../lib/catalogUtils';
import { ProductCard } from '../components/ProductCard';

const HERO_SPECIMEN_SLUGS = [
  'bolt-cutter',
  'bench-vices',
  'allen-keys-torx-long-9-pcs-set',
  'barrel-rotary-pump',
];

export function HomePage() {
  const { products, openInquiryDrawer } = useStore();
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  const visibleProducts = useMemo(
    () => products.filter((p) => p.status === 'visible'),
    [products],
  );

  const featuredProducts = useMemo(() => {
    const featured = visibleProducts.filter((p) => p.featured);
    return (featured.length >= 4 ? featured : visibleProducts).slice(0, 8);
  }, [visibleProducts]);

  const heroSpecimens = useMemo(() => {
    const bySlug = new Map(visibleProducts.map((p) => [p.slug, p]));
    return HERO_SPECIMEN_SLUGS.map((slug) => bySlug.get(slug)).filter(
      (p): p is NonNullable<typeof p> => Boolean(p),
    );
  }, [visibleProducts]);

  const liveMatches = useMemo(() => {
    const trimmed = quickQuery.trim();
    if (!trimmed) return [];
    return filterProducts(visibleProducts, {
      query: trimmed,
      categoryId: 'all',
      sort: 'featured',
    }).slice(0, 5);
  }, [quickQuery, visibleProducts]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of visibleProducts) {
      counts[p.categoryId] = (counts[p.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [visibleProducts]);

  const totalVariants = useMemo(
    () => visibleProducts.reduce((sum, p) => sum + p.variants.length, 0),
    [visibleProducts],
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <div>
      {/* Hero Section — Full Edge-to-Edge Split */}
      <section className="bg-surface border-b border-border">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-7 sm:py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 xl:gap-12 items-center">
            {/* Left Editorial Column */}
            <div className="lg:col-span-6 xl:col-span-7 space-y-5 sm:space-y-6">
              <div className="space-y-3.5">
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] xl:text-[52px] font-bold tracking-tight text-ink leading-[1.08] max-w-2xl">
                  Tools and hardware for the work ahead.
                </h1>
                <p className="text-sm sm:text-base lg:text-[17px] text-ink-secondary leading-relaxed max-w-2xl">
                  Explore industrial hand tools, cutting equipment, clamping gear, and workshop
                  hardware from Sun Tech Trading Co. W.L.L., Doha, Qatar. Inspect supplied
                  specification sheets by SKU and assemble a direct product inquiry.
                </p>
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center justify-center px-5 py-2.5 sm:py-3 text-sm font-semibold rounded-[4px] bg-sun-red text-white hover:bg-sun-red-hover transition-colors"
                >
                  Browse Products
                </Link>
                <button
                  type="button"
                  onClick={openInquiryDrawer}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-3 text-sm font-semibold rounded-[4px] border border-sun-indigo text-sun-indigo bg-surface hover:bg-sun-indigo hover:text-white transition-colors cursor-pointer"
                >
                  <ClipboardList className="w-4 h-4" aria-hidden="true" />
                  <span>Request an Inquiry</span>
                </button>
              </div>

              {/* Live SKU & Product Quick Finder ("One Live Thing") */}
              <div className="pt-1 max-w-2xl">
                <form onSubmit={handleSearchSubmit} className="relative" role="search">
                  <label htmlFor="hero-quick-search" className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Quick search across {visibleProducts.length} product families and{' '}
                    <span className="font-mono tabular-nums">{totalVariants}</span> supplied SKUs
                  </label>
                  <div className="flex">
                    <div className="relative flex-1">
                      <Search
                        className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="hero-quick-search"
                        type="search"
                        value={quickQuery}
                        onChange={(e) => setQuickQuery(e.target.value)}
                        placeholder="Search by product name or SKU (e.g., 351L-18, 414-08, Bolt Cutter)..."
                        className="w-full pl-10 pr-3 py-2.5 text-sm bg-canvas border border-border-strong rounded-l-[4px] focus:bg-white focus:border-sun-indigo focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2.5 text-sm font-medium bg-sun-indigo text-white rounded-r-[4px] hover:bg-sun-indigo-dark transition-colors cursor-pointer shrink-0"
                    >
                      Search
                    </button>
                  </div>

                  {/* Live instant match dropdown */}
                  {quickQuery.trim() && (
                    <div className="mt-1.5 bg-surface border border-border-strong rounded-[4px] shadow-md divide-y divide-border overflow-hidden">
                      {liveMatches.length > 0 ? (
                        <>
                          {liveMatches.map((p) => (
                            <Link
                              key={p.id}
                              to={`/products/${p.slug}`}
                              className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-sun-indigo-tint transition-colors"
                            >
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                className="w-10 h-10 object-contain bg-white border border-border rounded-[2px] p-0.5 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-ink truncate">{p.name}</p>
                                <p className="font-mono text-xs text-sun-indigo truncate">
                                  {getProductRangeLabel(p)}
                                </p>
                              </div>
                              <span className="text-xs font-medium text-ink-muted shrink-0">
                                View specs
                              </span>
                            </Link>
                          ))}
                          <div className="px-3.5 py-2 bg-canvas text-right">
                            <button
                              type="submit"
                              className="text-xs font-semibold text-sun-indigo hover:underline cursor-pointer"
                            >
                              View all catalog results for “{quickQuery.trim()}”
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="px-3.5 py-3 text-xs text-ink-secondary">
                          No matching product name or SKU found for “{quickQuery.trim()}”. Try a
                          code like <span className="font-mono text-ink">357-18</span> or{' '}
                          <span className="font-mono text-ink">375BL-0</span>.
                        </div>
                      )}
                    </div>
                  )}
                </form>
              </div>
            </div>

            {/* Right Architectural Specimen Plate (Real Client Product Photography) */}
            <div className="lg:col-span-6 xl:col-span-5">
              <div className="border border-border rounded-[4px] bg-border grid grid-cols-2 gap-[1px] overflow-hidden">
                {heroSpecimens.map((item) => (
                  <Link
                    key={item.id}
                    to={`/products/${item.slug}`}
                    className="bg-white p-3.5 sm:p-5 flex flex-col justify-between group hover:bg-canvas/70 transition-colors"
                  >
                    <div className="aspect-[4/3] flex items-center justify-center p-1.5 sm:p-2">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-contain max-h-[130px] transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="pt-3 border-t border-subtle mt-2">
                      <p className="text-xs font-semibold text-ink group-hover:text-sun-indigo truncate">
                        {item.name}
                      </p>
                      <p className="font-mono text-[11px] text-ink-muted truncate tabular-nums">
                        {getProductRangeLabel(item)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
              <p className="text-xs text-ink-muted mt-2.5">
                Supplied product photography paired with live workbook specification tables.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Category Shortcuts Ledger */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 pt-10 sm:pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-ink">
              Browse by product category
            </h2>
            <p className="text-sm text-ink-secondary mt-1">
              Categories reflect the supplied specification workbooks in this catalog demo.
              Additional product lines can be confirmed directly with Sun Tech.
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-sun-indigo hover:text-sun-indigo-dark shrink-0"
          >
            View full catalog ({visibleProducts.length})
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border border-border rounded-[4px] bg-border gap-[1px] overflow-hidden">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              className="bg-surface p-5 flex flex-col justify-between gap-4 hover:bg-sun-indigo-tint/50 transition-colors group sm:last:col-span-2 lg:last:col-span-1"
            >
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-ink group-hover:text-sun-indigo">
                  {cat.name}
                </h3>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {cat.description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-subtle text-xs">
                <span className="font-mono text-ink-muted tabular-nums">
                  {categoryCounts[cat.id] ?? 0} families
                </span>
                <span className="font-medium text-sun-indigo">Browse</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products Grid */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 pt-12 sm:pt-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-ink">
              Featured catalog families
            </h2>
            <p className="text-sm text-ink-secondary mt-1">
              Select any product to inspect full size schedules, SKU codes, and supplied dimensions.
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-sun-indigo hover:text-sun-indigo-dark shrink-0"
          >
            All {visibleProducts.length} product families
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Grounded Company Context & Inquiry Process Split */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 pt-12 sm:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-border rounded-[4px] bg-surface overflow-hidden">
          {/* Left: Verified Company & Location Context */}
          <div className="lg:col-span-6 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-border space-y-5">
            <h2 className="text-xl font-bold text-ink">
              Sun Tech Trading Co. W.L.L.
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              An industrial hardware and tools supplier in Doha, Qatar. This interactive catalog
              presents product families structured directly from supplied specification sheets so
              procurement teams can verify codes and sizes before requesting quotation terms.
            </p>
            <div className="flex items-start gap-2.5 border-l-2 border-sun-red pl-3.5 py-0.5 text-sm">
              <MapPin className="w-4 h-4 text-sun-red shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="font-medium text-ink">Doha, Qatar</p>
                <p className="text-xs text-ink-secondary">
                  P.O. Box 33115 (from supplied legacy catalog; confirm currentness)
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/about"
                className="px-4 py-2 text-sm font-medium rounded-[4px] border border-border-strong text-ink hover:border-sun-indigo hover:text-sun-indigo transition-colors"
              >
                About Sun Tech
              </Link>
              <Link
                to="/contact"
                className="px-4 py-2 text-sm font-medium rounded-[4px] border border-border-strong text-ink hover:border-sun-indigo hover:text-sun-indigo transition-colors"
              >
                Contact details
              </Link>
            </div>
          </div>

          {/* Right: Straightforward Inquiry Workflow */}
          <div className="lg:col-span-6 p-6 sm:p-8 bg-canvas/50 space-y-5">
            <h2 className="text-xl font-bold text-ink">
              How product inquiries work
            </h2>
            <ol className="space-y-4">
              <li className="flex gap-3.5">
                <span className="w-6 h-6 rounded-[3px] bg-sun-indigo text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Inspect specifications and SKU codes
                  </p>
                  <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                    Open any product card to view its full variant table, dimensions, and any
                    spreadsheet units flagged for confirmation.
                  </p>
                </div>
              </li>
              <li className="flex gap-3.5">
                <span className="w-6 h-6 rounded-[3px] bg-sun-indigo text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Build a multi-item quote list
                  </p>
                  <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                    Add one or more sizes across different tool families and specify your
                    buyer-requested quantities in the slide-over Inquiry List.
                  </p>
                </div>
              </li>
              <li className="flex gap-3.5">
                <span className="w-6 h-6 rounded-[3px] bg-sun-indigo text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Prepare a structured inquiry summary
                  </p>
                  <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                    Submit your project details to generate a local-only demo summary ready to copy
                    or print for review — no real email is sent in demo mode.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
