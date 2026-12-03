import rawSeed from './seedCatalog.json';
import rawMedia from './mediaLibrary.json';
import type { MediaItem, ProductFamily } from '../types/catalog';

export const SEED_PRODUCTS: ProductFamily[] = rawSeed as ProductFamily[];
export const MEDIA_LIBRARY: MediaItem[] = rawMedia as MediaItem[];
