import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Archive,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { useStore } from '../context/StoreContext';
import { filterProducts, productNeedsReview } from '../lib/catalogUtils';
import type { CategoryId, ProductFamily, ProductStatus } from '../types/catalog';
import { AdminProductEditor } from '../components/AdminProductEditor';

const DEMO_EMAIL = 'admin@suntech-demo.local';
const DEMO_PASS = 'SunTechDemo2026!';
const SESSION_KEY = 'suntech_demo_admin_authed_v1';

export default function AdminPage() {
  const {
    products,
    storageWarning,
    upsertProduct,
    duplicateProduct,
    setProductStatus,
    resetCatalogToSeed,
  } = useStore();

  const [authed, setAuthed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Manager filters
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [needsReviewOnly, setNeedsReviewOnly] = useState(false);

  // Modals
  const [editingProduct, setEditingProduct] = useState<ProductFamily | null | undefined>(undefined);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASS) {
      setAuthError('');
      setAuthed(true);
      try {
        sessionStorage.setItem(SESSION_KEY, 'true');
      } catch {
        // ignore
      }
    } else {
      setAuthError('Demo credentials did not match. Use the Demo access details shown below.');
    }
  };

  const handleFillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASS);
    setAuthError('');
  };

  const handleLogout = () => {
    setAuthed(false);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const stats = useMemo(() => {
    let visible = 0;
    let hidden = 0;
    let review = 0;
    for (const p of products) {
      if (p.status === 'visible') visible++;
      else hidden++;
      if (productNeedsReview(p)) review++;
    }
    return { total: products.length, visible, hidden, review };
  }, [products]);

  const filtered = useMemo(
    () =>
      filterProducts(products, {
        query,
        categoryId: categoryFilter,
        sort: 'name-asc',
        statusFilter,
        needsReviewOnly,
      }),
    [products, query, categoryFilter, statusFilter, needsReviewOnly],
  );

  if (!authed) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <div className="bg-surface border border-border rounded-[6px] p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <img
              src="/assets/suntech-logo.png"
              alt="The SunTech Group"
              className="h-11 w-auto object-contain"
            />
            <div>
              <h1 className="text-2xl font-bold text-ink">Demo Admin Sign-In</h1>
              <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                Client demonstration gate for catalog management. Uses local browser storage only —
                not production authentication.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} noValidate className="space-y-4">
            {authError && (
              <p className="text-xs text-sun-red-text bg-sun-red-tint border border-sun-red/30 rounded-[4px] px-3 py-2">
                {authError}
              </p>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-ink mb-1">
                Demo email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@suntech-demo.local"
                className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-xs font-semibold text-ink mb-1">
                Demo password
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter demo password"
                className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold rounded-[4px] bg-sun-indigo text-white hover:bg-sun-indigo-dark transition-colors cursor-pointer"
            >
              Sign in to Demo Admin
            </button>
          </form>

          {/* Visible Demo Access Hint + One-Click Fill */}
          <div className="border-t border-border pt-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                <KeyRound className="w-3.5 h-3.5 text-sun-indigo" />
                <span>Demo access</span>
              </span>
              <button
                type="button"
                onClick={handleFillDemo}
                className="text-xs font-semibold text-sun-indigo hover:underline cursor-pointer"
              >
                Fill demo credentials
              </button>
            </div>
            <div className="text-xs font-mono text-ink-secondary space-y-1">
              <p>
                Email: <span className="text-ink select-all">{DEMO_EMAIL}</span>
              </p>
              <p>
                Password: <span className="text-ink select-all">{DEMO_PASS}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-7 sm:py-8 space-y-6">
      {/* Admin Title Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold text-ink">Catalog Manager (Demo)</h1>
          <p className="text-sm text-ink-secondary mt-0.5">
            Sun Tech Trading Co. W.L.L. — {stats.review} of {stats.total} families have source
            workbook notes awaiting confirmation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setEditingProduct(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-[4px] bg-sun-red text-white hover:bg-sun-red-hover transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-[4px] border border-border-strong bg-surface text-ink hover:bg-subtle transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-[4px] border border-border text-ink-secondary hover:text-ink transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {storageWarning && (
        <div className="bg-warn-bg border border-warn-border rounded-[4px] p-3.5 text-xs text-warn-text">
          {storageWarning}
        </div>
      )}

      {/* Flat Hairline KPI Strip (app-screens.md: type not tiles, no icon circles) */}
      <div className="bg-surface border border-border rounded-[4px] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-border overflow-hidden">
        <button
          type="button"
          onClick={() => {
            setStatusFilter('all');
            setNeedsReviewOnly(false);
          }}
          className="p-4 sm:p-5 text-left hover:bg-canvas transition-colors cursor-pointer"
        >
          <span className="block text-xs text-ink-muted">Total product families</span>
          <span className="block text-2xl font-semibold font-mono text-ink mt-1 tabular-nums">
            {stats.total}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter('visible');
            setNeedsReviewOnly(false);
          }}
          className="p-4 sm:p-5 text-left hover:bg-canvas transition-colors cursor-pointer"
        >
          <span className="block text-xs text-ink-muted">Visible in public catalog</span>
          <span className="block text-2xl font-semibold font-mono text-ink mt-1 tabular-nums">
            {stats.visible}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter('draft');
            setNeedsReviewOnly(false);
          }}
          className="p-4 sm:p-5 text-left hover:bg-canvas transition-colors cursor-pointer"
        >
          <span className="block text-xs text-ink-muted">Draft / Archived</span>
          <span className="block text-2xl font-semibold font-mono text-ink mt-1 tabular-nums">
            {stats.hidden}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter('all');
            setNeedsReviewOnly((v) => !v);
          }}
          className={[
            'p-4 sm:p-5 text-left transition-colors cursor-pointer',
            needsReviewOnly ? 'bg-warn-bg' : 'hover:bg-canvas',
          ].join(' ')}
        >
          <span className="block text-xs text-warn-text font-medium">
            Needs review (Excel notes)
          </span>
          <span className="block text-2xl font-semibold font-mono text-warn-text mt-1 tabular-nums">
            {stats.review}
          </span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-surface border border-border rounded-[4px] p-3.5 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by product name or SKU code..."
            aria-label="Filter admin catalog"
            className="w-full pl-9 pr-3 py-2 text-sm bg-canvas border border-border-strong rounded-[4px] focus:bg-white focus:border-sun-indigo focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'all')}
            aria-label="Filter by category"
            className="px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] text-ink"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ProductStatus)}
            aria-label="Filter by status"
            className="px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] text-ink"
          >
            <option value="all">All statuses</option>
            <option value="visible">Visible</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          <button
            type="button"
            onClick={() => setNeedsReviewOnly((v) => !v)}
            className={[
              'inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-[4px] border transition-colors cursor-pointer',
              needsReviewOnly
                ? 'bg-warn-bg border-warn-border text-warn-text'
                : 'bg-white border-border-strong text-ink-secondary hover:text-ink',
            ].join(' ')}
          >
            <AlertCircle className="w-4 h-4" />
            <span>Needs review ({stats.review})</span>
          </button>
        </div>
      </div>

      {/* Product Table (flat rules, real thumbnails, honest alignment) */}
      <div className="bg-surface border border-border rounded-[4px] overflow-x-auto">
        <table className="w-full text-sm border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-border text-xs text-ink-muted bg-canvas/60">
              <th scope="col" className="px-4 py-3 text-left font-semibold">
                Product family
              </th>
              <th scope="col" className="px-4 py-3 text-left font-semibold">
                Category
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                Variants
              </th>
              <th scope="col" className="px-4 py-3 text-left font-semibold">
                Data audit
              </th>
              <th scope="col" className="px-4 py-3 text-left font-semibold">
                Status
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((product) => {
              const flagged = productNeedsReview(product);
              const flagCount =
                product.dataFlags.length +
                product.variants.filter((v) => Boolean(v.flagNote?.trim())).length;
              return (
                <tr key={product.id} className="hover:bg-canvas/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-11 h-11 object-contain bg-white border border-border rounded-[3px] p-1 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-ink truncate">{product.name}</p>
                        <p className="font-mono text-[11px] text-ink-muted truncate">
                          /{product.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-secondary">
                    {CATEGORY_MAP[product.categoryId]?.shortName ?? product.categoryId}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-ink tabular-nums">
                    {product.variants.length}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {flagged ? (
                      <button
                        type="button"
                        onClick={() => setEditingProduct(product)}
                        className="text-warn-text font-medium hover:underline cursor-pointer text-left"
                      >
                        {flagCount} {flagCount === 1 ? 'note' : 'notes'} to confirm
                      </button>
                    ) : (
                      <span className="text-ok-text">Clean</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span
                      className={[
                        'inline-block px-2 py-0.5 rounded-[3px] font-medium capitalize',
                        product.status === 'visible'
                          ? 'bg-ok-bg text-ok-text'
                          : product.status === 'draft'
                            ? 'bg-sun-indigo-tint text-sun-indigo'
                            : 'bg-subtle text-ink-muted',
                      ].join(' ')}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(product)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-[3px] border border-border-strong text-ink hover:border-sun-indigo hover:text-sun-indigo cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateProduct(product.id)}
                        title="Duplicate as draft"
                        aria-label={`Duplicate ${product.name}`}
                        className="p-1.5 rounded-[3px] border border-border text-ink-secondary hover:text-ink hover:bg-subtle cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setProductStatus(
                            product.id,
                            product.status === 'visible' ? 'draft' : 'visible',
                          )
                        }
                        title={
                          product.status === 'visible' ? 'Hide from public catalog' : 'Make visible'
                        }
                        aria-label={
                          product.status === 'visible'
                            ? `Hide ${product.name}`
                            : `Show ${product.name}`
                        }
                        className="p-1.5 rounded-[3px] border border-border text-ink-secondary hover:text-ink hover:bg-subtle cursor-pointer"
                      >
                        {product.status === 'visible' ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {product.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() => setProductStatus(product.id, 'archived')}
                          title="Archive product"
                          aria-label={`Archive ${product.name}`}
                          className="p-1.5 rounded-[3px] border border-border text-ink-secondary hover:text-sun-red-text hover:bg-sun-red-tint cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-ink-secondary">
                  No products match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Note */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
        <p>
          Demo storage notice: Changes are saved strictly in your browser&apos;s local storage and
          do not sync to a multi-user production database.
        </p>
        <Link to="/products" className="font-semibold text-sun-indigo hover:underline">
          View public catalog
        </Link>
      </div>

      {/* Product Editor Modal */}
      {editingProduct !== undefined && (
        <AdminProductEditor
          initialProduct={editingProduct}
          onSave={upsertProduct}
          onClose={() => setEditingProduct(undefined)}
        />
      )}

      {/* Confirmed Reset-to-Sample-Data Dialog */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161826]/60"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="bg-surface border border-border-strong rounded-[6px] shadow-xl max-w-md w-full p-6 space-y-4">
            <h2 id="reset-dialog-title" className="text-base font-bold text-ink">
              Reset catalog to sample Excel data?
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              This will clear all local Demo Admin edits, custom products, and visibility overrides,
              restoring the original 20 parsed Excel workbook families.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-[4px] border border-border-strong text-ink hover:bg-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetCatalogToSeed();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 text-sm font-semibold rounded-[4px] bg-sun-red text-white hover:bg-sun-red-hover cursor-pointer"
              >
                Reset Sample Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
