export type ProductStatus = 'visible' | 'draft' | 'archived';

export type CategoryId =
  | 'allen-keys-sets'
  | 'cutting-tools'
  | 'bending-tools'
  | 'punches-hand-tools'
  | 'clamps-vices-workshop';

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
}

export interface SpecColumn {
  key: string;
  label: string;
  unit: string;
  unitUncertain: boolean;
}

export interface ProductVariant {
  id: string;
  code: string;
  size: string;
  specs: Record<string, string>;
  flagNote: string;
}

export interface ProductFamily {
  id: string;
  slug: string;
  name: string;
  categoryId: CategoryId;
  summary: string;
  description: string;
  imageUrl: string;
  imageMatchNote?: string;
  sourceWorkbook?: string;
  status: ProductStatus;
  featured: boolean;
  packagingNote: string;
  displayMode: 'table' | 'datasheet';
  columns: SpecColumn[];
  sizeLabel?: string;
  sizeUnit: string;
  sizeUnitUncertain: boolean;
  variants: ProductVariant[];
  dataFlags: string[];
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  label: string;
  url: string;
  sourceFile: string;
}

export interface InquiryItem {
  key: string; // `${productId}::${variantId}`
  productId: string;
  productSlug: string;
  productName: string;
  categoryName: string;
  imageUrl: string;
  variantId: string;
  variantCode: string;
  variantSize: string;
  specSummary: string;
  requestedQty: number;
}

export interface InquiryContact {
  fullName: string;
  company: string;
  email: string;
  phone: string;
  location: string;
  notes: string;
}

export interface InquirySubmission {
  referenceId: string;
  submittedAt: string;
  contact: InquiryContact;
  items: InquiryItem[];
}
