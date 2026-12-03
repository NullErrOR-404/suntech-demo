import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  const { openInquiryDrawer } = useStore();

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 space-y-8">
      <div className="border-b border-border pb-5 space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">
          About Sun Tech Trading Co. W.L.L.
        </h1>
        <p className="text-base text-ink-secondary max-w-3xl leading-relaxed">
          Industrial hardware, hand tools, and workshop equipment supplier based in Doha, Qatar.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
        <div className="lg:col-span-7 space-y-6 text-sm text-ink-secondary leading-relaxed">
          <div className="bg-surface border border-border rounded-[4px] p-6 space-y-4">
            <img
              src="/assets/suntech-logo.png"
              alt="The SunTech Group"
              className="h-12 w-auto object-contain"
            />
            <p>
              Sun Tech Trading Co. W.L.L. supplies practical hand tools, cutting tools, bending
              equipment, clamping devices, and workshop hardware for industrial and trade buyers in
              Doha, Qatar.
            </p>
            <p>
              This interactive catalog demonstration is grounded strictly in the 20 product
              specification workbooks and matched product photography supplied by the client. Every
              product family preserves original SKU codes, size schedules, and dimensional tables so
              procurement teams can reference exact configurations when submitting an inquiry.
            </p>
            <p className="text-xs text-ink-muted border-t border-border pt-3">
              Note: Historical milestones, establishment dates, certifications, delivery schedules,
              and commercial contact numbers are intentionally omitted in this demo until formally
              confirmed for publication by Sun Tech Trading Co. W.L.L.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-[4px] p-6 space-y-3">
            <h2 className="text-base font-bold text-ink">
              Product groups represented in this demo
            </h2>
            <ul className="divide-y divide-subtle">
              {CATEGORIES.map((cat) => (
                <li key={cat.id} className="py-2.5 flex items-baseline justify-between gap-4">
                  <div>
                    <Link
                      to={`/products?category=${cat.id}`}
                      className="font-semibold text-ink hover:text-sun-indigo"
                    >
                      {cat.name}
                    </Link>
                    <p className="text-xs text-ink-secondary mt-0.5">{cat.description}</p>
                  </div>
                  <Link
                    to={`/products?category=${cat.id}`}
                    className="text-xs font-medium text-sun-indigo shrink-0 hover:underline"
                  >
                    Browse
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-border rounded-[4px] p-6 space-y-3">
            <img
              src="/assets/products/bench-vices.jpg"
              alt="Bench Vices supplied by Sun Tech Trading Co. W.L.L."
              className="w-full h-56 object-contain"
            />
            <p className="text-xs text-ink-muted border-t border-subtle pt-3">
              Supplied product photo: Bench Vices (codes 416-03 through 416-12, 5 kg to 50 kg).
            </p>
          </div>

          <div className="bg-sun-indigo-tint border border-sun-indigo/25 rounded-[4px] p-5 space-y-3">
            <h2 className="text-sm font-bold text-ink">Need a specific product or size?</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Browse the catalog to compare dimensions or open the Inquiry List to prepare a
              multi-item request.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/products"
                className="px-4 py-2 text-xs font-semibold rounded-[4px] bg-sun-red text-white hover:bg-sun-red-hover transition-colors"
              >
                Browse Products
              </Link>
              <button
                type="button"
                onClick={openInquiryDrawer}
                className="px-4 py-2 text-xs font-semibold rounded-[4px] border border-sun-indigo text-sun-indigo bg-white hover:bg-sun-indigo hover:text-white transition-colors cursor-pointer"
              >
                Open Inquiry List
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
