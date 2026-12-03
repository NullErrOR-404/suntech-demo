import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, ClipboardPlus, FileSpreadsheet, Send, X } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import type { ProductFamily } from '../types/catalog';
import { useStore } from '../context/StoreContext';

interface ProductDetailModalProps {
  product: ProductFamily;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const { addProductVariantToInquiry } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    () => product.variants[0]?.id ?? '',
  );
  const [justAdded, setJustAdded] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const category = CATEGORY_MAP[product.categoryId];

  useEffect(() => {
    setSelectedVariantId(product.variants[0]?.id ?? '');
    setJustAdded(false);
  }, [product]);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleAddOnly = () => {
    if (!selectedVariant) return;
    addProductVariantToInquiry(product, selectedVariant, { openDrawer: false });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const handleAskNow = () => {
    if (!selectedVariant) return;
    addProductVariantToInquiry(product, selectedVariant, { openDrawer: true });
    onClose();
  };

  const sizeHeading = product.sizeLabel || 'Size';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 lg:p-6 bg-[#161826]/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface border border-border-strong rounded-[4px] shadow-lg w-[96vw] max-w-[1360px] max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-border flex items-start justify-between gap-4 bg-surface shrink-0">
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs font-medium text-sun-indigo">
              {category?.name ?? product.categoryId}
            </p>
            <h2
              id="product-modal-title"
              className="text-lg sm:text-xl font-bold text-ink leading-tight"
            >
              {product.name}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close product specification view"
            className="w-9 h-9 inline-flex items-center justify-center rounded-[4px] border border-border text-ink-secondary hover:text-ink hover:bg-subtle cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Image & Context */}
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-border bg-canvas/40 flex flex-col">
              <div className="bg-white border-b border-border p-6 aspect-[4/3] flex items-center justify-center">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-contain max-h-[260px]"
                />
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {product.description}
                </p>

                <dl className="grid grid-cols-2 gap-3 text-xs border-t border-border pt-4">
                  <div>
                    <dt className="text-ink-muted">Configurations</dt>
                    <dd className="font-mono font-semibold text-ink mt-0.5 tabular-nums">
                      {product.variants.length}{' '}
                      {product.variants.length === 1 ? 'entry' : 'variants'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Packaging / MOQ</dt>
                    <dd className="text-ink mt-0.5">
                      {product.packagingNote.trim() || 'Confirmed on inquiry'}
                    </dd>
                  </div>
                  {product.sourceWorkbook && (
                    <div className="col-span-2">
                      <dt className="text-ink-muted">Supplied datasheet</dt>
                      <dd className="inline-flex items-center gap-1.5 font-mono text-ink-secondary mt-0.5">
                        <FileSpreadsheet className="w-3.5 h-3.5 text-sun-indigo shrink-0" />
                        <span>{product.sourceWorkbook}</span>
                      </dd>
                    </div>
                  )}
                </dl>

                {product.dataFlags.length > 0 && (
                  <div className="bg-warn-bg border-l-2 border-warn-border px-3.5 py-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-warn-text">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Data notes from supplied sheet</span>
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-warn-text leading-relaxed">
                      {product.dataFlags.map((flag, i) => (
                        <li key={i}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Selected Variant Action + Spec Table */}
            <div className="lg:col-span-8 flex flex-col">
              {/* Selected Variant Control Strip */}
              {selectedVariant && (
                <div className="bg-sun-indigo-tint border-b border-border px-5 sm:px-6 py-4 space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="text-xs text-ink-secondary block">
                        Selected configuration
                      </span>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="font-mono text-sm font-semibold text-sun-indigo tabular-nums">
                          {selectedVariant.code ? `SKU ${selectedVariant.code}` : 'SKU pending'}
                        </span>
                        <span className="text-border-strong">/</span>
                        <span className="text-sm font-medium text-ink">
                          {sizeHeading}: {selectedVariant.size}
                          {product.sizeUnit &&
                          !selectedVariant.size
                            .toLowerCase()
                            .includes(product.sizeUnit.toLowerCase()) &&
                          !(product.sizeUnit.toLowerCase() === 'in' && /["”“`']/.test(selectedVariant.size))
                            ? ` ${product.sizeUnit}`
                            : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedVariant.flagNote && (
                    <p className="text-xs text-warn-text bg-warn-bg border-l-2 border-warn-border px-2.5 py-1.5">
                      {selectedVariant.flagNote}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={handleAskNow}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-[4px] bg-sun-red text-white hover:bg-sun-red-hover transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Ask about this product</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleAddOnly}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-[4px] bg-surface border border-sun-indigo text-sun-indigo hover:bg-sun-indigo hover:text-white transition-colors cursor-pointer"
                    >
                      {justAdded ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Added to list</span>
                        </>
                      ) : (
                        <>
                          <ClipboardPlus className="w-4 h-4" aria-hidden="true" />
                          <span>Add to inquiry list</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="p-5 sm:p-6 space-y-5">

              {/* Specification Presentation: Key-Value Datasheet vs Multi-Variant Table */}
              {product.displayMode === 'datasheet' && selectedVariant ? (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-ink">
                    Technical datasheet
                  </h3>
                  <div className="border-y border-border overflow-hidden">
                    <table className="w-full text-sm border-collapse">
                      <tbody>
                        <tr className="border-b border-border bg-subtle/60">
                          <th
                            scope="row"
                            className="text-left px-3.5 py-2.5 font-medium text-ink-secondary w-40"
                          >
                            Product Code
                          </th>
                          <td className="px-3.5 py-2.5 font-mono font-semibold text-sun-indigo">
                            {selectedVariant.code || '—'}
                          </td>
                        </tr>
                        {product.columns.map((col) => (
                          <tr key={col.key} className="border-b last:border-b-0 border-border">
                            <th
                              scope="row"
                              className="text-left px-3.5 py-2.5 font-medium text-ink-secondary align-top"
                            >
                              <span>{col.label}</span>
                              {col.unitUncertain && (
                                <span className="block text-[11px] font-normal text-warn-text">
                                  unit/text to confirm
                                </span>
                              )}
                            </th>
                            <td className="px-3.5 py-2.5 text-ink">
                              {selectedVariant.specs[col.key] || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">
                      Sizes &amp; specification table
                    </h3>
                    {product.variants.length > 1 && (
                      <span className="text-xs text-ink-muted">
                        Select a row to inquire
                      </span>
                    )}
                  </div>

                  <div className="border-y border-border overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm border-collapse min-w-[440px]">
                      <thead>
                        <tr className="bg-subtle border-b border-border text-ink-secondary">
                          <th scope="col" className="w-9 px-2.5 py-2.5 text-center">
                            <span className="sr-only">Select</span>
                          </th>
                          <th scope="col" className="px-3 py-2.5 text-left font-semibold">
                            Code
                          </th>
                          <th scope="col" className="px-3 py-2.5 text-left font-semibold">
                            <span>{sizeHeading}</span>
                            {product.sizeUnit ? (
                              <span className="ml-1 font-normal text-ink-muted">
                                ({product.sizeUnit})
                              </span>
                            ) : product.sizeUnitUncertain ? (
                              <span className="block text-[10px] font-normal text-warn-text">
                                unit to confirm
                              </span>
                            ) : null}
                          </th>
                          {product.columns.map((col) => (
                            <th
                              key={col.key}
                              scope="col"
                              className="px-3 py-2.5 text-right font-semibold whitespace-nowrap"
                            >
                              <span>{col.label}</span>
                              {col.unit ? (
                                <span className="ml-1 font-normal text-ink-muted">
                                  ({col.unit})
                                </span>
                              ) : col.unitUncertain ? (
                                <span className="block text-[10px] font-normal text-warn-text">
                                  unit to confirm
                                </span>
                              ) : null}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {product.variants.map((variant) => {
                          const isSelected = variant.id === selectedVariant?.id;
                          return (
                            <tr
                              key={variant.id}
                              onClick={() => setSelectedVariantId(variant.id)}
                              className={[
                                'border-b last:border-b-0 border-border cursor-pointer transition-colors',
                                isSelected
                                  ? 'bg-sun-indigo-tint'
                                  : 'bg-surface hover:bg-canvas',
                              ].join(' ')}
                            >
                              <td className="px-2.5 py-2.5 text-center">
                                <input
                                  type="radio"
                                  name="selected-variant"
                                  checked={isSelected}
                                  onChange={() => setSelectedVariantId(variant.id)}
                                  aria-label={`Select ${variant.code || variant.size}`}
                                  className="accent-sun-indigo cursor-pointer"
                                />
                              </td>
                              <td className="px-3 py-2.5 font-mono text-xs sm:text-[13px] font-medium text-ink whitespace-nowrap tabular-nums">
                                <span>{variant.code || '—'}</span>
                                {variant.flagNote && (
                                  <span
                                    className="block text-[10px] font-sans font-medium text-warn-text"
                                    title={variant.flagNote}
                                  >
                                    {variant.flagNote.toLowerCase().includes('code')
                                      ? 'Confirm code'
                                      : 'Confirm value'}
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-2.5 font-mono text-xs sm:text-[13px] text-ink tabular-nums">
                                {variant.size || '—'}
                              </td>
                              {product.columns.map((col) => (
                                <td
                                  key={col.key}
                                  className="px-3 py-2.5 font-mono text-xs sm:text-[13px] text-ink-secondary text-right whitespace-nowrap tabular-nums"
                                >
                                  {variant.specs[col.key] || '—'}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <p className="text-xs text-ink-muted border-t border-border pt-3">
                Specifications supplied for this demo. Availability, pack quantities, and final
                technical tolerances are confirmed directly by Sun Tech Trading Co. W.L.L.
              </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
