import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

export interface CatalogItem {
  id: string;
  drive_id: string;
  title: string;
  kind: 'video' | 'image';
  hd: boolean;
}

export interface CatalogQueryParams {
  offset?: string | null;
  limit?: string | null;
  q?: string | null;
  kind?: string | null;
}

export interface CatalogQueryResult {
  total: number;
  items: CatalogItem[];
  has_images: boolean;
}

function loadCatalog(): CatalogItem[] {
  try {
    const require = createRequire(import.meta.url);
    return require('../data/catalog.json') as CatalogItem[];
  } catch {
    try {
      const catalogPath = path.resolve(process.cwd(), 'data', 'catalog.json');
      const raw = fs.readFileSync(catalogPath, 'utf-8');
      return JSON.parse(raw) as CatalogItem[];
    } catch (error) {
      console.error('Failed to load catalog.json:', error);
      return [];
    }
  }
}

const catalog = loadCatalog();
const hasImages = catalog.some((item) => item.kind === 'image');

export function queryCatalog(params: CatalogQueryParams): CatalogQueryResult {
  const rawOffset = Number.parseInt(String(params.offset ?? '0'), 10);
  const rawLimit = Number.parseInt(String(params.limit ?? '24'), 10);
  const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 60) : 24;
  const query = typeof params.q === 'string' ? params.q.trim().toLowerCase() : '';
  const kind = typeof params.kind === 'string' ? params.kind : '';

  let filtered = catalog;

  if (kind === 'video' || kind === 'image') {
    filtered = filtered.filter((item) => item.kind === kind);
  }

  if (query) {
    filtered = filtered.filter((item) => item.title.toLowerCase().includes(query));
  }

  const items = filtered.slice(offset, offset + limit);

  return {
    total: filtered.length,
    items,
    has_images: hasImages,
  };
}
