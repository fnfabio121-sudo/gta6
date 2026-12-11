export type MediaKind = 'video' | 'image';
export type FilterKind = 'all' | MediaKind;
export type Platform = 'desktop' | 'android' | 'ios';

export interface CatalogItem {
  id: string;
  drive_id: string;
  title: string;
  kind: MediaKind;
  hd: boolean;
}

export interface VideosApiResponse {
  total: number;
  items: CatalogItem[];
  has_images: boolean;
}

export const driveUrls = {
  preview: (id: string) => `https://drive.google.com/file/d/${id}/preview`,
  view: (id: string) => `https://drive.google.com/file/d/${id}/view?usp=sharing`,
  download: (id: string) =>
    `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
  thumbnail: (id: string, width = 640) =>
    `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`,
};

export function detectPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent;
  const isIPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || isIPadOS) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

const STORAGE_KEY = 'baixados:v1';
const STORAGE_EVENT = 'baixados-change';

export function subscribeDownloaded(callback: () => void): () => void {
  window.addEventListener(STORAGE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(STORAGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

export function getDownloadedSnapshot(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

export function markAsDownloaded(id: string): void {
  let set: Set<string>;
  try {
    set = new Set<string>(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
  } catch {
    set = new Set<string>();
  }
  set.add(id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set].slice(-5000)));
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new Event(STORAGE_EVENT));
}
