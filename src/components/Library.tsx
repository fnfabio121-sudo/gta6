import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  type CatalogItem,
  type FilterKind,
  type MediaKind,
  type Platform,
  type VideosApiResponse,
  detectPlatform,
  driveUrls,
  getDownloadedSnapshot,
  markAsDownloaded,
  subscribeDownloaded,
} from '../lib/drive';
import {
  CheckIcon,
  CloseIcon,
  DownloadIcon,
  ImageIcon,
  PlayIcon,
  SearchIcon,
} from './Icons';
import { MediaModal } from './MediaModal';

const noopSubscribe = () => () => {};

function Thumbnail({
  driveId,
  kind,
  alt,
  width = 480,
}: {
  driveId: string;
  kind: MediaKind;
  alt: string;
  width?: number;
}) {
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading');

  return (
    <div className="relative h-full w-full overflow-hidden bg-raised">
      {status !== 'ok' && (
        <div
          className={`absolute inset-0 grid place-items-center ${
            status === 'loading' ? 'skeleton' : ''
          }`}
        >
          {status === 'error' && (
            <div className="flex flex-col items-center gap-2 text-muted">
              {kind === 'image' ? (
                <ImageIcon className="h-6 w-6" />
              ) : (
                <PlayIcon className="h-6 w-6" />
              )}
              <span className="text-[11px]">Sem miniatura</span>
            </div>
          )}
        </div>
      )}

      {status !== 'error' && (
        <img
          src={driveUrls.thumbnail(driveId, width)}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setStatus('ok')}
          onError={() => setStatus('error')}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            status === 'ok' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}

interface MediaCardProps {
  video: CatalogItem;
  platform: Platform | null;
  downloaded: boolean;
  onOpen: (item: CatalogItem, focus?: 'download') => void;
  onDownloaded: (item: CatalogItem) => void;
}

const MediaCard = memo(function MediaCard({
  video,
  platform,
  downloaded,
  onOpen,
  onDownloaded,
}: MediaCardProps) {
  const isImage = video.kind === 'image';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition hover:border-white/15">
      <button
        type="button"
        onClick={() => onOpen(video)}
        className="relative aspect-[9/14] w-full overflow-hidden text-left"
        aria-label={`Assistir ${video.title}`}
      >
        <Thumbnail driveId={video.drive_id} kind={video.kind} alt={video.title} />

        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        <span className="absolute left-2 top-2 flex gap-1">
          {video.hd && (
            <span className="rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-sun">
              HD
            </span>
          )}
          {isImage && (
            <span className="rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-ocean">
              IMAGEM
            </span>
          )}
        </span>

        {downloaded && (
          <span className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-ocean">
            <CheckIcon /> baixado
          </span>
        )}

        <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-ink shadow-xl">
            <PlayIcon className="ml-0.5 h-5 w-5" />
          </span>
        </span>
      </button>

      <div className="flex flex-1 flex-col gap-2.5 p-3">
        <h3 className="line-clamp-2 text-[13px] font-medium leading-snug text-soft">
          {video.title}
        </h3>

        <div className="mt-auto grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onOpen(video)}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-raised px-2 py-2 text-xs font-semibold hover:bg-line"
          >
            <PlayIcon className="h-3.5 w-3.5" /> {isImage ? 'Ver' : 'Assistir'}
          </button>

          {platform && platform !== 'ios' ? (
            <a
              href={driveUrls.download(video.drive_id)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onDownloaded(video)}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-white px-2 py-2 text-xs font-semibold text-ink hover:bg-white/90"
            >
              <DownloadIcon className="h-3.5 w-3.5" /> Baixar
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onOpen(video, 'download')}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-white px-2 py-2 text-xs font-semibold text-ink hover:bg-white/90"
            >
              <DownloadIcon className="h-3.5 w-3.5" /> Baixar
            </button>
          )}
        </div>
      </div>
    </article>
  );
});

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="skeleton aspect-[9/14]" />
      <div className="space-y-2 p-3">
        <div className="skeleton h-3 w-4/5 rounded" />
        <div className="skeleton h-8 rounded-lg" />
      </div>
    </div>
  );
}

interface LibraryProps {
  initialQuery?: string;
  initialKind?: FilterKind;
}

const FILTER_OPTIONS: ReadonlyArray<[FilterKind, string]> = [
  ['all', 'Todos'],
  ['video', 'Vídeos'],
  ['image', 'Imagens'],
];

export function Library({ initialQuery = '', initialKind = 'all' }: LibraryProps) {
  const platform = useSyncExternalStore<Platform | null>(
    noopSubscribe,
    detectPlatform,
    () => null,
  );
  const downloadedRaw = useSyncExternalStore(
    subscribeDownloaded,
    getDownloadedSnapshot,
    () => '[]',
  );
  const downloadedSet = useMemo(() => {
    try {
      return new Set<string>(JSON.parse(downloadedRaw) as string[]);
    } catch {
      return new Set<string>();
    }
  }, [downloadedRaw]);

  const [inputQuery, setInputQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [kind, setKind] = useState<FilterKind>(initialKind);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasImages, setHasImages] = useState(false);
  const [selected, setSelected] = useState<{
    video: CatalogItem;
    focus?: 'download';
  } | null>(null);

  const requestSeqRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputQuery(initialQuery);
    setDebouncedQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setKind(initialKind);
  }, [initialKind]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(inputQuery.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [inputQuery]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (debouncedQuery) {
      url.searchParams.set('q', debouncedQuery);
    } else {
      url.searchParams.delete('q');
    }
    if (kind === 'image') {
      url.searchParams.set('tipo', 'imagem');
    } else if (kind === 'video') {
      url.searchParams.set('tipo', 'video');
    } else {
      url.searchParams.delete('tipo');
    }
    window.history.replaceState(null, '', url);
  }, [debouncedQuery, kind]);

  const fetchPage = useCallback(
    async (offset: number) => {
      const seq = ++requestSeqRef.current;
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        offset: String(offset),
        limit: '24',
      });
      if (debouncedQuery) params.set('q', debouncedQuery);
      if (kind !== 'all') params.set('kind', kind);

      const response = await fetch(`/api/videos?${params.toString()}`).catch(() => null);
      if (seq !== requestSeqRef.current) return;

      const data: VideosApiResponse | null = response?.ok ? await response.json() : null;
      if (seq !== requestSeqRef.current) return;

      setLoading(false);
      if (!data) {
        setError('Não foi possível carregar os vídeos. Verifique sua conexão.');
        return;
      }

      setItems((prev) => (offset === 0 ? data.items : [...prev, ...data.items]));
      setTotal(data.total);
      setHasImages(data.has_images);
    },
    [debouncedQuery, kind],
  );

  useEffect(() => {
    void fetchPage(0);
  }, [fetchPage]);

  const hasMore = total !== null && items.length < total;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading || error) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchPage(items.length);
        }
      },
      { rootMargin: '800px 0px' },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, error, items.length, fetchPage]);

  const handleOpen = useCallback((video: CatalogItem, focus?: 'download') => {
    setSelected({ video, focus });
  }, []);

  const handleClose = useCallback(() => {
    setSelected(null);
  }, []);

  const handleDownloaded = useCallback((video: CatalogItem) => {
    markAsDownloaded(video.id);
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl uppercase tracking-wide sm:text-4xl">
            Biblioteca <span className="vice-text">de vídeos</span>
          </h1>
          <p className="mt-1 text-sm text-muted" aria-live="polite">
            {total === null
              ? 'Carregando…'
              : debouncedQuery
                ? `${total.toLocaleString('pt-BR')} resultado(s) para “${debouncedQuery}”`
                : `${total.toLocaleString('pt-BR')} itens disponíveis`}
          </p>
        </div>
      </div>

      <div className="sticky top-14 z-20 -mx-4 mt-5 bg-ink/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Buscar por título</span>
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={inputQuery}
              onChange={(event) => setInputQuery(event.target.value)}
              placeholder="Buscar por título…"
              enterKeyHint="search"
              className="w-full rounded-xl border border-line bg-surface py-3 pl-10 pr-10 text-base outline-none placeholder:text-muted/70 focus:border-sun sm:text-sm"
            />
            {inputQuery && (
              <button
                type="button"
                onClick={() => setInputQuery('')}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:text-white"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            )}
          </label>

          {hasImages && (
            <div className="grid grid-cols-3 rounded-xl border border-line bg-surface p-1 text-xs font-medium sm:w-72">
              {FILTER_OPTIONS.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setKind(value)}
                  aria-pressed={kind === value}
                  className={`rounded-lg py-2 transition ${
                    kind === value ? 'bg-raised text-white' : 'text-muted hover:text-soft'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {items.map((item) => (
          <MediaCard
            key={item.id}
            video={item}
            platform={platform}
            downloaded={downloadedSet.has(item.id)}
            onOpen={handleOpen}
            onDownloaded={handleDownloaded}
          />
        ))}
        {loading &&
          Array.from({ length: items.length ? 6 : 12 }).map((_, idx) => (
            <SkeletonCard key={`s${idx}`} />
          ))}
      </div>

      {!loading && !error && total === 0 && (
        <div className="mt-16 text-center">
          <p className="text-soft">
            {debouncedQuery
              ? 'Nenhum vídeo encontrado com esse título.'
              : 'A biblioteca ainda está vazia.'}
          </p>
          {debouncedQuery && (
            <button
              type="button"
              onClick={() => setInputQuery('')}
              className="mt-3 text-sm text-sun underline underline-offset-4"
            >
              Limpar busca
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-vice">{error}</p>
          <button
            type="button"
            onClick={() => void fetchPage(items.length)}
            className="rounded-xl border border-line px-4 py-2 text-sm hover:bg-raised"
          >
            Tentar novamente
          </button>
        </div>
      )}

      <div ref={sentinelRef} aria-hidden="true" className="h-px" />

      {hasMore && !loading && !error && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => void fetchPage(items.length)}
            className="rounded-xl border border-line px-5 py-2.5 text-sm font-medium hover:bg-raised"
          >
            Carregar mais
          </button>
        </div>
      )}

      {selected && (
        <MediaModal
          key={selected.video.id}
          video={selected.video}
          focus={selected.focus}
          platform={platform}
          onClose={handleClose}
          onDownloaded={handleDownloaded}
        />
      )}
    </div>
  );
}
