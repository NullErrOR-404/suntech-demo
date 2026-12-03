import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { getProductRangeLabel, productNeedsReview } from '../lib/catalogUtils';
import type { ProductFamily } from '../types/catalog';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: ProductFamily;
  linkSearch?: string;
}

export function ProductCard({ product, linkSearch = '' }: ProductCardProps) {
  const { addProductVariantToInquiry } = useStore();
  const category = CATEGORY_MAP[product.categoryId];
  const rangeLabel = getProductRangeLabel(product);
  const hasNotes = productNeedsReview(product);
  const detailPath = `/products/${product.slug}${linkSearch}`;

  const handleQuickAdd = () => {
    const primaryVariant = product.variants[0];
    if (!primaryVariant) return;
    addProductVariantToInquiry(product, primaryVariant);
  };

  return (
    <article className="bg-surface border border-border rounded-[4px] flex flex-col justify-between transition-colors hover:border-sun-indigo group">
      <div>
        <Link
          to={detailPath}
          className="block aspect-[4/3] bg-white p-3.5 sm:p-5 border-b border-border overflow-hidden"
          aria-label={`View specifications for ${product.name}`}
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </Link>

        <div className="p-3.5 sm:p-4 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
            <span>{category?.shortName ?? product.categoryId}</span>
            {hasNotes && (
              <span
                className="text-warn-text font-medium"
                title="Some spreadsheet units or codes are marked for confirmation"
              >
                Spec notes
              </span>
            )}
          </div>

          <h3 className="text-[15px] font-semibold text-ink leading-snug">
            <Link
              to={detailPath}
              className="hover:text-sun-indigo transition-colors focus-visible:underline"
            >
              {product.name}
            </Link>
          </h3>

          <p className="font-mono text-xs text-sun-indigo tabular-nums">
            {rangeLabel}
          </p>

          <p className="text-xs text-ink-secondary leading-relaxed line-clamp-2">
            {product.summary}
          </p>
        </div>
      </div>

      <div className="px-3.5 sm:px-4 py-2.5 sm:py-3 border-t border-subtle flex items-center gap-2">
        <Link
          to={detailPath}
          className="flex-1 text-center px-3 py-2 text-xs font-medium rounded-[4px] border border-border-strong text-ink hover:border-sun-indigo hover:text-sun-indigo transition-colors"
        >
          View specifications
        </Link>
        <button
          type="button"
          onClick={handleQuickAdd}
          className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium rounded-[4px] bg-sun-red text-white hover:bg-sun-red-hover transition-colors cursor-pointer shrink-0"
          aria-label={`Add ${product.name} to inquiry list`}
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Inquire</span>
        </button>
      </div>
    </article>
  );
}
