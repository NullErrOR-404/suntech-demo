import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  Minus,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatInquiryPlainText, validateInquiryContact } from '../lib/inquiryUtils';
import type { InquiryContact } from '../types/catalog';

const EMPTY_CONTACT: InquiryContact = {
  fullName: '',
  company: '',
  email: '',
  phone: '',
  location: '',
  notes: '',
};

export function InquiryDrawer() {
  const {
    isInquiryOpen,
    closeInquiryDrawer,
    inquiryItems,
    setInquiryItemQty,
    removeFromInquiry,
    clearInquiryList,
    submitDemoInquiry,
    lastSubmission,
    clearLastSubmission,
  } = useStore();

  const [contact, setContact] = useState<InquiryContact>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<Partial<Record<keyof InquiryContact, string>>>({});
  const [copied, setCopied] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isInquiryOpen) return;
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeInquiryDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isInquiryOpen, closeInquiryDrawer]);

  if (!isInquiryOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateInquiryContact(contact);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    submitDemoInquiry(contact);
    setContact(EMPTY_CONTACT);
    setErrors({});
  };

  const handleCopySummary = async () => {
    if (!lastSubmission) return;
    try {
      await navigator.clipboard.writeText(formatInquiryPlainText(lastSubmission));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback ignored silently
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#161826]/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeInquiryDrawer();
      }}
    >
      <div className="bg-surface w-full max-w-xl h-full flex flex-col border-l border-border-strong shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3 shrink-0 no-print">
          <div>
            <h2 id="inquiry-drawer-title" className="text-lg font-bold text-ink">
              Inquiry &amp; Quote List
            </h2>
            <p className="text-xs text-ink-muted">
              {lastSubmission
                ? `Demo request ${lastSubmission.referenceId}`
                : `${inquiryItems.length} ${inquiryItems.length === 1 ? 'item' : 'items'} selected`}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeInquiryDrawer}
            aria-label="Close inquiry drawer"
            className="w-9 h-9 inline-flex items-center justify-center rounded-[4px] border border-border text-ink-secondary hover:text-ink hover:bg-subtle cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {lastSubmission ? (
            <div className="space-y-5">
              <div className="bg-ok-bg border border-ok-border rounded-[4px] p-4 space-y-2">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-ok-text shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-ok-text">
                      Demo inquiry prepared locally ({lastSubmission.referenceId})
                    </h3>
                    <p className="text-xs text-ok-text leading-relaxed">
                      Local demo confirmation only. No email was sent and no personal data was
                      transmitted to Sun Tech or any external server.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action buttons for presentation */}
              <div className="flex flex-wrap gap-2 no-print">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[4px] bg-sun-indigo text-white hover:bg-sun-indigo-dark transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied summary</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="w-3.5 h-3.5" />
                      <span>Copy summary</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[4px] border border-border-strong text-ink hover:bg-subtle transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print summary</span>
                </button>
                <button
                  type="button"
                  onClick={clearLastSubmission}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[4px] border border-border text-ink-secondary hover:text-ink transition-colors cursor-pointer"
                >
                  Start another inquiry
                </button>
              </div>

              {/* Prepared Request Preview */}
              <div className="border border-border rounded-[4px] divide-y divide-border text-xs">
                <div className="p-3.5 bg-subtle/60 flex justify-between gap-2">
                  <span className="font-semibold text-ink">Prepared Request Summary</span>
                  <span className="font-mono text-ink-muted">{lastSubmission.submittedAt}</span>
                </div>
                <div className="p-3.5 space-y-1 text-ink-secondary">
                  <p>
                    <strong className="text-ink">Name:</strong> {lastSubmission.contact.fullName}
                  </p>
                  {lastSubmission.contact.company && (
                    <p>
                      <strong className="text-ink">Company / Project:</strong>{' '}
                      {lastSubmission.contact.company}
                    </p>
                  )}
                  <p>
                    <strong className="text-ink">Email:</strong> {lastSubmission.contact.email}
                  </p>
                  {lastSubmission.contact.phone && (
                    <p>
                      <strong className="text-ink">Phone:</strong> {lastSubmission.contact.phone}
                    </p>
                  )}
                  {lastSubmission.contact.location && (
                    <p>
                      <strong className="text-ink">Location:</strong>{' '}
                      {lastSubmission.contact.location}
                    </p>
                  )}
                  {lastSubmission.contact.notes && (
                    <p className="pt-1">
                      <strong className="text-ink">Notes:</strong> {lastSubmission.contact.notes}
                    </p>
                  )}
                </div>
                <div className="p-3.5 space-y-2">
                  <p className="font-semibold text-ink">
                    Requested items ({lastSubmission.items.length})
                  </p>
                  {lastSubmission.items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-start justify-between gap-3 py-1.5 border-b last:border-b-0 border-subtle"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-ink">{item.productName}</p>
                        <p className="font-mono text-[11px] text-sun-indigo">
                          {item.variantCode ? `SKU ${item.variantCode}` : 'SKU pending'} —{' '}
                          {item.specSummary || item.variantSize}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-ink shrink-0 tabular-nums">
                        Qty {item.requestedQty}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : inquiryItems.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <div className="space-y-1.5 max-w-xs mx-auto">
                <h3 className="text-base font-semibold text-ink">
                  Your inquiry list is empty
                </h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Browse the catalog to inspect specification tables and add specific product
                  families or SKU codes to request a quote.
                </p>
              </div>
              <Link
                to="/products"
                onClick={closeInquiryDrawer}
                className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-[4px] bg-sun-red text-white hover:bg-sun-red-hover transition-colors"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <>
              {/* Line Items */}
              <section aria-label="Selected inquiry items" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink">
                    Selected products &amp; requested quantities
                  </h3>
                  <button
                    type="button"
                    onClick={clearInquiryList}
                    className="text-xs text-ink-muted hover:text-sun-red-text transition-colors cursor-pointer"
                  >
                    Clear list
                  </button>
                </div>

                <div className="border border-border rounded-[4px] divide-y divide-border">
                  {inquiryItems.map((item) => (
                    <div key={item.key} className="p-3.5 flex gap-3 items-start">
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="w-14 h-14 object-contain bg-white border border-border rounded-[3px] p-1 shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/products/${item.productSlug}`}
                            onClick={closeInquiryDrawer}
                            className="text-sm font-semibold text-ink hover:text-sun-indigo leading-snug"
                          >
                            {item.productName}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromInquiry(item.key)}
                            aria-label={`Remove ${item.productName} (${item.variantCode || item.variantSize})`}
                            className="text-ink-muted hover:text-sun-red-text p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="font-mono text-xs text-sun-indigo">
                          {item.variantCode ? `SKU ${item.variantCode}` : 'SKU pending'}
                        </p>
                        <p className="text-xs text-ink-secondary">
                          {item.specSummary || `Size: ${item.variantSize}`}
                        </p>

                        <div className="pt-1.5 flex items-center gap-2">
                          <span className="text-[11px] text-ink-muted">Requested qty:</span>
                          <div className="inline-flex items-center border border-border-strong rounded-[3px] bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                setInquiryItemQty(item.key, Math.max(1, item.requestedQty - 1))
                              }
                              aria-label="Decrease requested quantity"
                              className="px-2 py-1 text-ink-secondary hover:bg-subtle cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <input
                              type="number"
                              min={1}
                              max={99999}
                              value={item.requestedQty}
                              onChange={(e) =>
                                setInquiryItemQty(item.key, Number(e.target.value) || 1)
                              }
                              aria-label={`Requested quantity for ${item.productName}`}
                              className="w-14 text-center text-xs font-mono py-1 border-x border-border focus:outline-none tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={() => setInquiryItemQty(item.key, item.requestedQty + 1)}
                              aria-label="Increase requested quantity"
                              className="px-2 py-1 text-ink-secondary hover:bg-subtle cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-ink-muted">
                  Quantities entered represent buyer-requested amounts only and do not imply live
                  stock availability.
                </p>
              </section>

              {/* Contact Form */}
              <form onSubmit={handleSubmit} noValidate className="space-y-4 border-t border-border pt-5">
                <h3 className="text-sm font-semibold text-ink">
                  Your details for Sun Tech
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="inq-name" className="block text-xs font-medium text-ink mb-1">
                      Full name <span className="text-sun-red-text">*</span>
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      required
                      value={contact.fullName}
                      onChange={(e) => setContact({ ...contact, fullName: e.target.value })}
                      placeholder="Your name"
                      className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="text-xs text-sun-red-text mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="inq-company" className="block text-xs font-medium text-ink mb-1">
                      Company / Project
                    </label>
                    <input
                      id="inq-company"
                      type="text"
                      value={contact.company}
                      onChange={(e) => setContact({ ...contact, company: e.target.value })}
                      placeholder="Organization or site"
                      className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="inq-email" className="block text-xs font-medium text-ink mb-1">
                      Email <span className="text-sun-red-text">*</span>
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      required
                      value={contact.email}
                      onChange={(e) => setContact({ ...contact, email: e.target.value })}
                      placeholder="name@company.example"
                      className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                    />
                    {errors.email && (
                      <p className="text-xs text-sun-red-text mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="inq-phone" className="block text-xs font-medium text-ink mb-1">
                      Phone (optional)
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      value={contact.phone}
                      onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                      placeholder="Phone number"
                      className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="inq-location" className="block text-xs font-medium text-ink mb-1">
                    Destination / Location
                  </label>
                  <input
                    id="inq-location"
                    type="text"
                    value={contact.location}
                    onChange={(e) => setContact({ ...contact, location: e.target.value })}
                    placeholder="e.g., Doha, Qatar"
                    className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-notes" className="block text-xs font-medium text-ink mb-1">
                    Notes / Application
                  </label>
                  <textarea
                    id="inq-notes"
                    rows={3}
                    value={contact.notes}
                    onChange={(e) => setContact({ ...contact, notes: e.target.value })}
                    placeholder="Specify required packaging, sizing confirmation, or project schedule"
                    className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none resize-y"
                  />
                </div>

                <div className="bg-subtle border border-border rounded-[4px] p-3 text-xs text-ink-secondary leading-relaxed">
                  <strong className="text-ink">Demo mode notice:</strong> Submitting prepares a
                  local confirmation summary for presentation only. No email is sent and no form
                  data leaves your browser.
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-sm font-semibold rounded-[4px] bg-sun-red text-white hover:bg-sun-red-hover transition-colors cursor-pointer"
                >
                  Prepare Demo Inquiry
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
