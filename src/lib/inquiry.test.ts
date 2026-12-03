import { describe, it, expect, beforeEach } from 'vitest';
import {
  addInquiryItem,
  updateInquiryQty,
  removeInquiryItem,
  validateInquiryContact,
  formatInquiryPlainText,
  loadInquiryFromStorage,
  saveInquiryToStorage,
} from './inquiryUtils';
import type { InquiryItem, InquirySubmission } from '../types/catalog';

const sampleItem: InquiryItem = {
  key: 'bolt-cutter::bc-4',
  productId: 'bolt-cutter',
  productSlug: 'bolt-cutter',
  productName: 'Bolt Cutter',
  categoryName: 'Cutting Tools',
  imageUrl: '/assets/products/bolt-cutter.jpg',
  variantId: 'bc-4',
  variantCode: '357-18',
  variantSize: '450',
  specSummary: 'Length: 450 | Cap: 6 - 8',
  requestedQty: 2,
};

describe('Inquiry list operations and persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds new items and increments quantity when adding an existing variant', () => {
    const once = addInquiryItem([], sampleItem);
    expect(once).toHaveLength(1);
    expect(once[0].requestedQty).toBe(2);

    const twice = addInquiryItem(once, { ...sampleItem, requestedQty: 3 });
    expect(twice).toHaveLength(1);
    expect(twice[0].requestedQty).toBe(5);
  });

  it('clamps updated quantity to at least 1 and removes items cleanly', () => {
    const clamped = updateInquiryQty([sampleItem], sampleItem.key, 0);
    expect(clamped[0].requestedQty).toBe(1);

    const removed = removeInquiryItem(clamped, sampleItem.key);
    expect(removed).toHaveLength(0);
  });

  it('persists inquiry items in localStorage', () => {
    saveInquiryToStorage([sampleItem]);
    expect(loadInquiryFromStorage()).toEqual([sampleItem]);
  });

  it('validates required inquiry contact fields and generates a copyable summary', () => {
    const errs = validateInquiryContact({
      fullName: '',
      company: '',
      email: 'not-an-email',
      phone: '',
      location: '',
      notes: '',
    });
    expect(errs.fullName).toBeTruthy();
    expect(errs.email).toBeTruthy();

    const submission: InquirySubmission = {
      referenceId: 'DEMO-ST-1001',
      submittedAt: '2026-12-03T12:00:00Z',
      contact: {
        fullName: 'Tariq Al-Mansoor',
        company: 'Al-Khor Fabrication',
        email: 'tariq@example.qa',
        phone: '+974 0000 0000',
        location: 'Doha Industrial Area',
        notes: 'Please confirm lead time and packaging.',
      },
      items: [sampleItem],
    };
    const text = formatInquiryPlainText(submission);
    expect(text).toContain('DEMO-ST-1001');
    expect(text).toContain('357-18');
    expect(text).toContain('Bolt Cutter');
    expect(text).toContain('LOCAL DEMO ONLY');
  });
});
