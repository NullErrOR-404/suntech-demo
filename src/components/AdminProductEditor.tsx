import React, { useEffect, useMemo, useState } from 'react';
import { ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { MEDIA_LIBRARY } from '../data/seedCatalog';
import { slugifyTitle, validateProductDraft } from '../lib/catalogUtils';
import { compressImageFile } from '../lib/imageUtils';
import type {
  CategoryId,
  ProductFamily,
  ProductStatus,
  ProductVariant,
  SpecColumn,
} from '../types/catalog';

interface AdminProductEditorProps {
  initialProduct: ProductFamily | null;
  onSave: (product: ProductFamily) => { ok: boolean; error?: string };
  onClose: () => void;
}

function createEmptyProduct(): ProductFamily {
  const stamp = Date.now().toString().slice(-5);
  return {
    id: `custom-${stamp}`,
    slug: '',
    name: '',
    categoryId: 'punches-hand-tools',
    summary: '',
    description: '',
    imageUrl: MEDIA_LIBRARY[0]?.url ?? '/assets/products/adjustable-spanner.jpg',
    sourceWorkbook: 'Added in Demo Admin',
    status: 'visible',
    featured: false,
    packagingNote: '',
    displayMode: 'table',
    columns: [{ key: 'weightKg', label: 'Weight', unit: 'kg', unitUncertain: false }],
    sizeLabel: 'Size',
    sizeUnit: '',
    sizeUnitUncertain: false,
    variants: [{ id: `v-${stamp}-1`, code: '', size: '', specs: { weightKg: '' }, flagNote: '' }],
    dataFlags: [],
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}

export function AdminProductEditor({
  initialProduct,
  onSave,
  onClose,
}: AdminProductEditorProps) {
  const [draft, setDraft] = useState<ProductFamily>(() =>
    initialProduct
      ? {
          ...initialProduct,
          columns: initialProduct.columns.map((c) => ({ ...c })),
          variants: initialProduct.variants.map((v) => ({ ...v, specs: { ...v.specs } })),
          dataFlags: [...initialProduct.dataFlags],
        }
      : createEmptyProduct(),
  );
  const [slugTouched, setSlugTouched] = useState(Boolean(initialProduct));
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaQuery, setMediaQuery] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [newColLabel, setNewColLabel] = useState('');
  const [newColUnit, setNewColUnit] = useState('');
  const [newFlagText, setNewFlagText] = useState('');

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const filteredMedia = useMemo(() => {
    const q = mediaQuery.trim().toLowerCase();
    if (!q) return MEDIA_LIBRARY;
    return MEDIA_LIBRARY.filter(
      (m) => m.label.toLowerCase().includes(q) || m.sourceFile.toLowerCase().includes(q),
    );
  }, [mediaQuery]);

  const handleNameChange = (name: string) => {
    setDraft((prev) => ({
      ...prev,
      name,
      slug: slugTouched ? prev.slug : slugifyTitle(name),
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const compressed = await compressImageFile(file, 720);
      setDraft((prev) => ({ ...prev, imageUrl: compressed }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const addSpecColumn = () => {
    const label = newColLabel.trim();
    if (!label) return;
    const key = slugifyTitle(label).replace(/-/g, '_') || `spec_${draft.columns.length + 1}`;
    if (draft.columns.some((c) => c.key === key)) return;
    const col: SpecColumn = {
      key,
      label,
      unit: newColUnit.trim(),
      unitUncertain: !newColUnit.trim(),
    };
    setDraft((prev) => ({
      ...prev,
      columns: [...prev.columns, col],
      variants: prev.variants.map((v) => ({
        ...v,
        specs: { ...v.specs, [key]: '' },
      })),
    }));
    setNewColLabel('');
    setNewColUnit('');
  };

  const removeSpecColumn = (key: string) => {
    setDraft((prev) => ({
      ...prev,
      columns: prev.columns.filter((c) => c.key !== key),
      variants: prev.variants.map((v) => {
        const nextSpecs = { ...v.specs };
        delete nextSpecs[key];
        return { ...v, specs: nextSpecs };
      }),
    }));
  };

  const toggleColumnUnitUncertain = (key: string) => {
    setDraft((prev) => ({
      ...prev,
      columns: prev.columns.map((c) =>
        c.key === key ? { ...c, unitUncertain: !c.unitUncertain } : c,
      ),
    }));
  };

  const updateColumnUnit = (key: string, unit: string) => {
    setDraft((prev) => ({
      ...prev,
      columns: prev.columns.map((c) =>
        c.key === key ? { ...c, unit, unitUncertain: unit.trim() ? false : c.unitUncertain } : c,
      ),
    }));
  };

  const addVariantRow = () => {
    const specs: Record<string, string> = {};
    for (const c of draft.columns) specs[c.key] = '';
    const nextRow: ProductVariant = {
      id: `v-${Date.now()}-${draft.variants.length + 1}`,
      code: '',
      size: '',
      specs,
      flagNote: '',
    };
    setDraft((prev) => ({ ...prev, variants: [...prev.variants, nextRow] }));
  };

  const updateVariant = (id: string, patch: Partial<ProductVariant>) => {
    setDraft((prev) => ({
      ...prev,
      variants: prev.variants.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    }));
  };

  const updateVariantSpec = (id: string, colKey: string, val: string) => {
    setDraft((prev) => ({
      ...prev,
      variants: prev.variants.map((v) =>
        v.id === id ? { ...v, specs: { ...v.specs, [colKey]: val } } : v,
      ),
    }));
  };

  const removeVariant = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      variants: prev.variants.filter((v) => v.id !== id),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateProductDraft({
      name: draft.name,
      categoryId: draft.categoryId,
      variants: draft.variants,
    });
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    const cleanSummary =
      draft.summary.trim() ||
      `${draft.variants.length} ${draft.variants.length === 1 ? 'configuration' : 'variants'} available.`;
    const result = onSave({
      ...draft,
      name: draft.name.trim(),
      slug: draft.slug.trim() || slugifyTitle(draft.name),
      summary: cleanSummary,
      description: draft.description.trim() || cleanSummary,
    });
    if (!result.ok) {
      setErrors([result.error ?? 'Could not save product to browser storage.']);
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#161826]/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-editor-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border-strong rounded-[6px] shadow-2xl w-[96vw] max-w-[1360px] max-h-[93vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 id="admin-editor-title" className="text-lg font-bold text-ink">
              {initialProduct ? `Edit Product — ${initialProduct.name}` : 'Add New Product Family'}
            </h2>
            <p className="text-xs text-ink-muted">
              Changes persist in local browser storage for this demo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="w-9 h-9 inline-flex items-center justify-center rounded-[4px] border border-border text-ink-secondary hover:text-ink hover:bg-subtle cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-6">
          {errors.length > 0 && (
            <div className="bg-sun-red-tint border border-sun-red/40 rounded-[4px] p-3.5 text-xs text-sun-red-text space-y-1">
              <p className="font-semibold">Please resolve the following before saving:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                {errors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Core Identity + Media Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ed-name" className="block text-xs font-semibold text-ink mb-1">
                    Product family name <span className="text-sun-red-text">*</span>
                  </label>
                  <input
                    id="ed-name"
                    type="text"
                    required
                    value={draft.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g., Heavy Duty Pipe Wrench"
                    className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ed-slug" className="block text-xs font-semibold text-ink mb-1">
                    URL slug
                  </label>
                  <input
                    id="ed-slug"
                    type="text"
                    value={draft.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setDraft({ ...draft, slug: e.target.value });
                    }}
                    placeholder="auto-generated-slug"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="ed-cat" className="block text-xs font-semibold text-ink mb-1">
                    Category <span className="text-sun-red-text">*</span>
                  </label>
                  <select
                    id="ed-cat"
                    value={draft.categoryId}
                    onChange={(e) =>
                      setDraft({ ...draft, categoryId: e.target.value as CategoryId })
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ed-status" className="block text-xs font-semibold text-ink mb-1">
                    Visibility status
                  </label>
                  <select
                    id="ed-status"
                    value={draft.status}
                    onChange={(e) =>
                      setDraft({ ...draft, status: e.target.value as ProductStatus })
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                  >
                    <option value="visible">Visible (public catalog)</option>
                    <option value="draft">Draft (hidden)</option>
                    <option value="archived">Archived (hidden)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ed-pkg" className="block text-xs font-semibold text-ink mb-1">
                    Packaging / MOQ (optional)
                  </label>
                  <input
                    id="ed-pkg"
                    type="text"
                    value={draft.packagingNote}
                    onChange={(e) => setDraft({ ...draft, packagingNote: e.target.value })}
                    placeholder="Leave blank unless confirmed"
                    className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ed-summary" className="block text-xs font-semibold text-ink mb-1">
                  Card summary
                </label>
                <input
                  id="ed-summary"
                  type="text"
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  placeholder="Concise one-line grounded product summary"
                  className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ed-desc" className="block text-xs font-semibold text-ink mb-1">
                  Product description
                </label>
                <textarea
                  id="ed-desc"
                  rows={2}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="Practical B2B technical description"
                  className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none resize-y"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                  className="accent-sun-indigo"
                />
                <span>Show in Featured Catalog Families on Home page</span>
              </label>
            </div>

            {/* Image Preview & Media Picker */}
            <div className="lg:col-span-4 space-y-3">
              <span className="block text-xs font-semibold text-ink">Product image</span>
              <div className="bg-white border border-border rounded-[4px] p-4 aspect-[4/3] flex items-center justify-center">
                {draft.imageUrl ? (
                  <img
                    src={draft.imageUrl}
                    alt={draft.name || 'Product preview'}
                    className="w-full h-full object-contain max-h-[160px]"
                  />
                ) : (
                  <span className="text-xs text-ink-muted">No image selected</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowMediaPicker((v) => !v)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[4px] border border-sun-indigo text-sun-indigo hover:bg-sun-indigo-tint cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Client Media Library ({MEDIA_LIBRARY.length})</span>
                </button>
                <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[4px] border border-border-strong text-ink hover:bg-subtle cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
              {uploadError && <p className="text-xs text-sun-red-text">{uploadError}</p>}
            </div>
          </div>

          {/* Expandable Bundled Client Media Picker */}
          {showMediaPicker && (
            <div className="border border-border-strong rounded-[4px] bg-canvas p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">
                  Select from supplied Sun Tech product photography
                </span>
                <input
                  type="search"
                  value={mediaQuery}
                  onChange={(e) => setMediaQuery(e.target.value)}
                  placeholder="Filter client images..."
                  className="px-2.5 py-1 text-xs bg-white border border-border-strong rounded-[3px] w-56"
                />
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 max-h-52 overflow-y-auto pr-1">
                {filteredMedia.map((media) => {
                  const selected = draft.imageUrl === media.url;
                  return (
                    <button
                      key={media.id}
                      type="button"
                      onClick={() => {
                        setDraft({ ...draft, imageUrl: media.url });
                        setShowMediaPicker(false);
                      }}
                      className={[
                        'p-2 bg-white border rounded-[3px] text-left space-y-1 cursor-pointer transition-colors',
                        selected
                          ? 'border-sun-indigo ring-1 ring-sun-indigo'
                          : 'border-border hover:border-sun-indigo',
                      ].join(' ')}
                    >
                      <img
                        src={media.url}
                        alt={media.label}
                        loading="lazy"
                        className="w-full h-14 object-contain"
                      />
                      <span className="block text-[10px] text-ink-secondary truncate">
                        {media.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Specification Columns Configuration */}
          <div className="border-t border-border pt-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-bold text-ink">Specification columns &amp; units</h3>
              <span className="text-xs text-ink-muted">
                Mark uncertain units explicitly instead of guessing
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-canvas border border-border rounded-[4px] p-3">
              <div>
                <label className="block text-[11px] font-medium text-ink-secondary mb-1">
                  Primary size column label
                </label>
                <input
                  type="text"
                  value={draft.sizeLabel || 'Size'}
                  onChange={(e) => setDraft({ ...draft, sizeLabel: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-border-strong rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-ink-secondary mb-1">
                  Size unit (blank if unconfirmed)
                </label>
                <input
                  type="text"
                  value={draft.sizeUnit}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sizeUnit: e.target.value,
                      sizeUnitUncertain: e.target.value.trim() ? false : draft.sizeUnitUncertain,
                    })
                  }
                  placeholder="e.g., mm, in"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-border-strong rounded-[3px]"
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="inline-flex items-center gap-1.5 text-xs text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.sizeUnitUncertain}
                    onChange={(e) => setDraft({ ...draft, sizeUnitUncertain: e.target.checked })}
                    className="accent-sun-indigo"
                  />
                  <span>Flag size unit to confirm</span>
                </label>
              </div>
            </div>

            {draft.columns.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {draft.columns.map((col) => (
                  <div
                    key={col.key}
                    className="inline-flex items-center gap-2 px-2.5 py-1.5 bg-surface border border-border-strong rounded-[4px] text-xs"
                  >
                    <span className="font-semibold text-ink">{col.label}</span>
                    <input
                      type="text"
                      value={col.unit}
                      onChange={(e) => updateColumnUnit(col.key, e.target.value)}
                      placeholder="unit"
                      aria-label={`Unit for ${col.label}`}
                      className="w-14 px-1.5 py-0.5 text-[11px] font-mono bg-canvas border border-border rounded-[2px]"
                    />
                    <label className="inline-flex items-center gap-1 text-[11px] text-ink-muted cursor-pointer">
                      <input
                        type="checkbox"
                        checked={col.unitUncertain}
                        onChange={() => toggleColumnUnitUncertain(col.key)}
                        className="accent-sun-indigo"
                      />
                      <span>Confirm?</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => removeSpecColumn(col.key)}
                      aria-label={`Remove ${col.label} column`}
                      className="text-ink-muted hover:text-sun-red-text cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newColLabel}
                onChange={(e) => setNewColLabel(e.target.value)}
                placeholder="New spec column (e.g., Jaw Width)"
                className="px-2.5 py-1.5 text-xs bg-white border border-border-strong rounded-[3px] w-52"
              />
              <input
                type="text"
                value={newColUnit}
                onChange={(e) => setNewColUnit(e.target.value)}
                placeholder="Unit (optional)"
                className="px-2.5 py-1.5 text-xs bg-white border border-border-strong rounded-[3px] w-28"
              />
              <button
                type="button"
                onClick={addSpecColumn}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-[3px] border border-sun-indigo text-sun-indigo hover:bg-sun-indigo-tint cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add column</span>
              </button>
            </div>
          </div>

          {/* Variant Rows Editor */}
          <div className="border-t border-border pt-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-ink">
                Variant rows ({draft.variants.length})
              </h3>
              <button
                type="button"
                onClick={addVariantRow}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-[4px] bg-sun-indigo text-white hover:bg-sun-indigo-dark cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add variant row</span>
              </button>
            </div>

            <div className="border border-border rounded-[4px] overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-subtle border-b border-border text-ink-secondary">
                    <th className="px-2.5 py-2 text-left font-semibold">SKU Code</th>
                    <th className="px-2.5 py-2 text-left font-semibold">
                      {draft.sizeLabel || 'Size'}
                    </th>
                    {draft.columns.map((c) => (
                      <th key={c.key} className="px-2.5 py-2 text-left font-semibold">
                        {c.label}
                        {c.unit ? ` (${c.unit})` : ''}
                      </th>
                    ))}
                    <th className="px-2.5 py-2 text-left font-semibold">Row flag / note</th>
                    <th className="px-2 py-2 w-10">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {draft.variants.map((variant) => (
                    <tr key={variant.id} className="bg-surface">
                      <td className="p-2">
                        <input
                          type="text"
                          value={variant.code}
                          onChange={(e) => updateVariant(variant.id, { code: e.target.value })}
                          placeholder="e.g. 351-10"
                          className="w-28 px-2 py-1 font-mono bg-canvas border border-border rounded-[3px] focus:bg-white focus:border-sun-indigo focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={variant.size}
                          onChange={(e) => updateVariant(variant.id, { size: e.target.value })}
                          placeholder="Size"
                          className="w-28 px-2 py-1 font-mono bg-canvas border border-border rounded-[3px] focus:bg-white focus:border-sun-indigo focus:outline-none"
                        />
                      </td>
                      {draft.columns.map((c) => (
                        <td key={c.key} className="p-2">
                          <input
                            type="text"
                            value={variant.specs[c.key] ?? ''}
                            onChange={(e) => updateVariantSpec(variant.id, c.key, e.target.value)}
                            className="w-24 px-2 py-1 font-mono bg-canvas border border-border rounded-[3px] focus:bg-white focus:border-sun-indigo focus:outline-none"
                          />
                        </td>
                      ))}
                      <td className="p-2">
                        <input
                          type="text"
                          value={variant.flagNote}
                          onChange={(e) => updateVariant(variant.id, { flagNote: e.target.value })}
                          placeholder="Optional audit note"
                          className="w-40 px-2 py-1 bg-canvas border border-border rounded-[3px] focus:bg-white focus:border-sun-indigo focus:outline-none"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeVariant(variant.id)}
                          aria-label="Delete variant row"
                          className="text-ink-muted hover:text-sun-red-text p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Workbook-level Data Audit Flags */}
          <div className="border-t border-border pt-5 space-y-2.5">
            <h3 className="text-sm font-bold text-ink">
              Data review flags ({draft.dataFlags.length})
            </h3>
            {draft.dataFlags.length > 0 ? (
              <ul className="space-y-1.5">
                {draft.dataFlags.map((flag, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-warn-bg border border-warn-border rounded-[4px] text-xs text-warn-text"
                  >
                    <span>{flag}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          dataFlags: draft.dataFlags.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-[11px] font-semibold underline shrink-0 cursor-pointer"
                    >
                      Mark resolved
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ok-text">No open data review flags on this product.</p>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={newFlagText}
                onChange={(e) => setNewFlagText(e.target.value)}
                placeholder="Add a data confirmation note..."
                className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-border-strong rounded-[3px]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newFlagText.trim()) return;
                  setDraft({ ...draft, dataFlags: [...draft.dataFlags, newFlagText.trim()] });
                  setNewFlagText('');
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-[3px] border border-border-strong text-ink hover:bg-subtle cursor-pointer"
              >
                Add flag
              </button>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="border-t border-border pt-4 flex items-center justify-end gap-3 sticky bottom-0 bg-surface">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-[4px] border border-border-strong text-ink hover:bg-subtle cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold rounded-[4px] bg-sun-red text-white hover:bg-sun-red-hover cursor-pointer"
            >
              {initialProduct ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
