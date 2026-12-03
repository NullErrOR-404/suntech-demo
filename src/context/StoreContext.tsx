import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type {
  InquiryContact,
  InquiryItem,
  InquirySubmission,
  ProductFamily,
  ProductStatus,
  ProductVariant,
} from '../types/catalog';
import {
  formatVariantSpecSummary,
  loadCatalogFromStorage,
  resetCatalogStorage,
  saveCatalogToStorage,
  slugifyTitle,
} from '../lib/catalogUtils';
import {
  addInquiryItem,
  clearInquiryStorage,
  generateDemoReferenceId,
  loadInquiryFromStorage,
  removeInquiryItem,
  saveInquiryToStorage,
  updateInquiryQty,
} from '../lib/inquiryUtils';

interface ToastMessage {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface StoreContextValue {
  products: ProductFamily[];
  storageWarning: string | null;
  inquiryItems: InquiryItem[];
  totalInquiryCount: number;
  isInquiryOpen: boolean;
  lastSubmission: InquirySubmission | null;
  toast: ToastMessage | null;
  dismissToast: () => void;
  openInquiryDrawer: () => void;
  closeInquiryDrawer: () => void;
  addProductVariantToInquiry: (
    product: ProductFamily,
    variant: ProductVariant,
    opts?: { openDrawer?: boolean; qty?: number },
  ) => void;
  setInquiryItemQty: (key: string, qty: number) => void;
  removeFromInquiry: (key: string) => void;
  clearInquiryList: () => void;
  submitDemoInquiry: (contact: InquiryContact) => InquirySubmission;
  clearLastSubmission: () => void;
  upsertProduct: (product: ProductFamily) => { ok: boolean; error?: string };
  duplicateProduct: (productId: string) => void;
  setProductStatus: (productId: string, status: ProductStatus) => void;
  resetCatalogToSeed: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<ProductFamily[]>(() => loadCatalogFromStorage());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [inquiryItems, setInquiryItems] = useState<InquiryItem[]>(() => loadInquiryFromStorage());
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [lastSubmission, setLastSubmission] = useState<InquirySubmission | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (text: string, actionLabel?: string, onAction?: () => void) => {
      setToast({ id: Date.now(), text, actionLabel, onAction });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const persistProducts = useCallback((next: ProductFamily[]) => {
    setProducts(next);
    const res = saveCatalogToStorage(next);
    setStorageWarning(res.ok ? null : res.error ?? 'Could not save to localStorage.');
    return res;
  }, []);

  const persistInquiry = useCallback((next: InquiryItem[]) => {
    setInquiryItems(next);
    saveInquiryToStorage(next);
  }, []);

  const openInquiryDrawer = useCallback(() => setIsInquiryOpen(true), []);
  const closeInquiryDrawer = useCallback(() => setIsInquiryOpen(false), []);

  const addProductVariantToInquiry = useCallback(
    (
      product: ProductFamily,
      variant: ProductVariant,
      opts?: { openDrawer?: boolean; qty?: number },
    ) => {
      const categoryName = CATEGORY_MAP[product.categoryId]?.name ?? product.categoryId;
      const item: InquiryItem = {
        key: `${product.id}::${variant.id}`,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        categoryName,
        imageUrl: product.imageUrl,
        variantId: variant.id,
        variantCode: variant.code,
        variantSize: variant.size,
        specSummary: formatVariantSpecSummary(product, variant),
        requestedQty: opts?.qty ?? 1,
      };
      setLastSubmission(null);
      setInquiryItems((prev) => {
        const next = addInquiryItem(prev, item);
        saveInquiryToStorage(next);
        return next;
      });
      if (opts?.openDrawer) {
        setIsInquiryOpen(true);
      } else {
        const label = variant.code
          ? `${product.name} (${variant.code})`
          : `${product.name} (${variant.size})`;
        showToast(`Added ${label} to inquiry list`, 'Open list', () => setIsInquiryOpen(true));
      }
    },
    [showToast],
  );

  const setInquiryItemQty = useCallback(
    (key: string, qty: number) => {
      setInquiryItems((prev) => {
        const next = updateInquiryQty(prev, key, qty);
        saveInquiryToStorage(next);
        return next;
      });
    },
    [],
  );

  const removeFromInquiry = useCallback((key: string) => {
    setInquiryItems((prev) => {
      const next = removeInquiryItem(prev, key);
      saveInquiryToStorage(next);
      return next;
    });
  }, []);

  const clearInquiryList = useCallback(() => {
    persistInquiry([]);
    clearInquiryStorage();
  }, [persistInquiry]);

  const submitDemoInquiry = useCallback(
    (contact: InquiryContact): InquirySubmission => {
      const submission: InquirySubmission = {
        referenceId: generateDemoReferenceId(),
        submittedAt: new Date().toLocaleString('en-GB', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        contact,
        items: inquiryItems.map((i) => ({ ...i })),
      };
      setLastSubmission(submission);
      persistInquiry([]);
      clearInquiryStorage();
      return submission;
    },
    [inquiryItems, persistInquiry],
  );

  const clearLastSubmission = useCallback(() => setLastSubmission(null), []);

  const upsertProduct = useCallback(
    (product: ProductFamily) => {
      const stamped: ProductFamily = {
        ...product,
        slug: product.slug.trim() || slugifyTitle(product.name),
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      const exists = products.some((p) => p.id === stamped.id);
      const next = exists
        ? products.map((p) => (p.id === stamped.id ? stamped : p))
        : [stamped, ...products];
      const res = persistProducts(next);
      if (res.ok) {
        showToast(exists ? `Saved changes to ${stamped.name}` : `Added ${stamped.name} to catalog`);
      }
      return res;
    },
    [products, persistProducts, showToast],
  );

  const duplicateProduct = useCallback(
    (productId: string) => {
      const source = products.find((p) => p.id === productId);
      if (!source) return;
      const suffix = Date.now().toString().slice(-4);
      const copyName = `${source.name} (Copy)`;
      const copy: ProductFamily = {
        ...source,
        id: `${source.id}-copy-${suffix}`,
        slug: `${source.slug}-copy-${suffix}`,
        name: copyName,
        status: 'draft',
        featured: false,
        columns: source.columns.map((c) => ({ ...c })),
        variants: source.variants.map((v, idx) => ({
          ...v,
          id: `${v.id}-c${idx + 1}-${suffix}`,
          specs: { ...v.specs },
        })),
        dataFlags: [...source.dataFlags],
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      persistProducts([copy, ...products]);
      showToast(`Duplicated as draft: ${copyName}`);
    },
    [products, persistProducts, showToast],
  );

  const setProductStatus = useCallback(
    (productId: string, status: ProductStatus) => {
      const target = products.find((p) => p.id === productId);
      if (!target) return;
      const next = products.map((p) =>
        p.id === productId
          ? { ...p, status, updatedAt: new Date().toISOString().slice(0, 10) }
          : p,
      );
      persistProducts(next);
      showToast(`${target.name} marked as ${status}`);
    },
    [products, persistProducts, showToast],
  );

  const resetCatalogToSeed = useCallback(() => {
    const fresh = resetCatalogStorage();
    setProducts(fresh);
    setStorageWarning(null);
    showToast('Catalog reset to the 20 original Excel seed families');
  }, [showToast]);

  const totalInquiryCount = inquiryItems.reduce((sum, item) => sum + item.requestedQty, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        storageWarning,
        inquiryItems,
        totalInquiryCount,
        isInquiryOpen,
        lastSubmission,
        toast,
        dismissToast: () => setToast(null),
        openInquiryDrawer,
        closeInquiryDrawer,
        addProductVariantToInquiry,
        setInquiryItemQty,
        removeFromInquiry,
        clearInquiryList,
        submitDemoInquiry,
        clearLastSubmission,
        upsertProduct,
        duplicateProduct,
        setProductStatus,
        resetCatalogToSeed,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
