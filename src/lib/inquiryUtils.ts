import type { InquiryContact, InquiryItem, InquirySubmission } from '../types/catalog';

const INQUIRY_STORAGE_KEY = 'suntech_demo_inquiry_v1';

export function addInquiryItem(items: InquiryItem[], next: InquiryItem): InquiryItem[] {
  const existingIndex = items.findIndex((i) => i.key === next.key);
  if (existingIndex === -1) {
    return [...items, { ...next, requestedQty: Math.max(1, next.requestedQty) }];
  }
  return items.map((item, idx) =>
    idx === existingIndex
      ? { ...item, requestedQty: item.requestedQty + Math.max(1, next.requestedQty) }
      : item,
  );
}

export function updateInquiryQty(items: InquiryItem[], key: string, qty: number): InquiryItem[] {
  const safeQty = Number.isFinite(qty) ? Math.max(1, Math.min(99999, Math.floor(qty))) : 1;
  return items.map((item) => (item.key === key ? { ...item, requestedQty: safeQty } : item));
}

export function removeInquiryItem(items: InquiryItem[], key: string): InquiryItem[] {
  return items.filter((item) => item.key !== key);
}

export function loadInquiryFromStorage(): InquiryItem[] {
  try {
    const raw = localStorage.getItem(INQUIRY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as InquiryItem[]) : [];
  } catch {
    return [];
  }
}

export function saveInquiryToStorage(items: InquiryItem[]): void {
  try {
    localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors in demo mode
  }
}

export function clearInquiryStorage(): void {
  try {
    localStorage.removeItem(INQUIRY_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function validateInquiryContact(contact: InquiryContact): Partial<Record<keyof InquiryContact, string>> {
  const errors: Partial<Record<keyof InquiryContact, string>> = {};
  if (!contact.fullName.trim()) {
    errors.fullName = 'Please enter your name.';
  }
  if (!contact.email.trim()) {
    errors.email = 'Please enter your work email.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  return errors;
}

export function generateDemoReferenceId(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DEMO-ST-${rand}`;
}

export function formatInquiryPlainText(submission: InquirySubmission): string {
  const lines: string[] = [
    'SUN TECH TRADING CO. W.L.L. — PRODUCT INQUIRY SUMMARY (LOCAL DEMO ONLY)',
    `Reference: ${submission.referenceId}`,
    `Prepared: ${submission.submittedAt}`,
    '',
    'BUYER DETAILS',
    `Name: ${submission.contact.fullName}`,
    submission.contact.company ? `Company / Project: ${submission.contact.company}` : '',
    `Email: ${submission.contact.email}`,
    submission.contact.phone ? `Phone: ${submission.contact.phone}` : '',
    submission.contact.location ? `Destination / Location: ${submission.contact.location}` : '',
    '',
    `REQUESTED ITEMS (${submission.items.length})`,
    ...submission.items.map((item, idx) => {
      const code = item.variantCode ? `SKU ${item.variantCode}` : 'SKU pending';
      return `${idx + 1}. ${item.productName} [${code}] — Requested Qty: ${item.requestedQty}\n   Specs: ${item.specSummary || item.variantSize || 'See catalog sheet'}`;
    }),
    '',
    submission.contact.notes ? `NOTES / APPLICATION\n${submission.contact.notes}\n` : '',
    'Notice: Prepared locally in demo mode. No data was transmitted to an external server or email service.',
  ];
  return lines.filter((l) => l !== '').join('\n');
}
