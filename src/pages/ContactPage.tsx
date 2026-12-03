import React, { useState } from 'react';
import { CheckCircle2, ClipboardList, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ContactPage() {
  const { openInquiryDrawer } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your name and a valid email address.');
      return;
    }
    if (!message.trim()) {
      setError('Please enter your inquiry message.');
      return;
    }
    setError('');
    setSubmittedRef(`DEMO-MSG-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 space-y-8">
      <div className="border-b border-border pb-5 space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">
          Contact Sun Tech Trading Co. W.L.L.
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-3xl">
          Submit a general inquiry or open the multi-item Inquiry List to request specific catalog
          SKU codes and sizes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
        {/* Left: Grounded Doha Context & Clearly Marked Demo Placeholders */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-surface border border-border rounded-[4px] p-6 space-y-5">
            <h2 className="text-base font-bold text-ink">Location &amp; contact details</h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-sun-red shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Doha, Qatar</p>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    P.O. Box 33115, Doha, Qatar
                  </p>
                  <p className="text-[11px] text-warn-text mt-1">
                    From supplied legacy catalog — confirm currentness before production launch.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-subtle">
                <Phone className="w-4 h-4 text-sun-indigo shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Telephone</p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Demo placeholder — client-approved phone number to be confirmed.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-subtle">
                <Mail className="w-4 h-4 text-sun-indigo shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Sales email</p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Demo placeholder — client-approved sales email to be confirmed.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-sun-indigo-tint border border-sun-indigo/25 rounded-[4px] p-5 space-y-3">
            <h2 className="text-sm font-bold text-ink">Requesting specific SKUs?</h2>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Use the Inquiry List to attach exact product families, sizes, and buyer-requested
              quantities directly from the catalog.
            </p>
            <button
              type="button"
              onClick={openInquiryDrawer}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-[4px] bg-sun-indigo text-white hover:bg-sun-indigo-dark transition-colors cursor-pointer"
            >
              <ClipboardList className="w-4 h-4" />
              <span>Open Inquiry List</span>
            </button>
          </div>
        </div>

        {/* Right: Local-only Demo Contact Form */}
        <div className="lg:col-span-7 bg-surface border border-border rounded-[4px] p-6 sm:p-7">
          {submittedRef ? (
            <div className="space-y-4">
              <div className="bg-ok-bg border border-ok-border rounded-[4px] p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-ok-text shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-ok-text">
                    Demo message recorded locally ({submittedRef})
                  </h2>
                  <p className="text-xs text-ok-text leading-relaxed">
                    This website is running in client demo mode. No email was transmitted and no
                    data was sent to any external server.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef(null);
                  setName('');
                  setEmail('');
                  setCompany('');
                  setMessage('');
                }}
                className="px-4 py-2 text-xs font-semibold rounded-[4px] border border-border-strong text-ink hover:bg-subtle cursor-pointer"
              >
                Write another demo message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-ink">General inquiry form (Demo)</h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Demonstrates the contact capture workflow without external transmission.
                </p>
              </div>

              {error && (
                <p className="text-xs text-sun-red-text bg-sun-red-tint border border-sun-red/30 rounded-[4px] px-3 py-2">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-ink mb-1">
                    Full name <span className="text-sun-red-text">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-ink mb-1">
                    Work email <span className="text-sun-red-text">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.example"
                    className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-company" className="block text-xs font-medium text-ink mb-1">
                  Company / Project (optional)
                </label>
                <input
                  id="contact-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company or project site"
                  className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-ink mb-1">
                  Inquiry details <span className="text-sun-red-text">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us which tools, sizes, or specifications you need confirmed."
                  className="w-full px-3 py-2 text-sm bg-white border border-border-strong rounded-[4px] focus:border-sun-indigo focus:outline-none resize-y"
                />
              </div>

              <p className="border-l-2 border-sun-indigo pl-3 py-0.5 text-xs text-ink-secondary">
                Demo-only form: submitting confirms locally in your browser and does not send
                external emails.
              </p>

              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold rounded-[4px] bg-sun-red text-white hover:bg-sun-red-hover transition-colors cursor-pointer"
              >
                Prepare Demo Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
