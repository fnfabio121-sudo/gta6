import { useEffect, useRef, useState } from 'react';
import { type CatalogItem, type Platform, driveUrls } from '../lib/drive';
import { CloseIcon, DownloadIcon, ExternalLinkIcon } from './Icons';

const SOCIAL_LINKS = [
  { id: 'tiktok', label: 'Publicar no TikTok', url: 'https://www.tiktok.com/upload' },
  { id: 'shorts', label: 'Publicar no YouTube Shorts', url: 'https://www.youtube.com/upload' },
  { id: 'kwai', label: 'Publicar no Kwai', url: 'https://www.kwai.com/' },
] as const;

const PLATFORM_TIPS: Record<Platform, string[]> = {
  desktop: [
    'O download começa em uma nova aba.',
    'Em arquivos grandes, o Drive pode avisar que não conseguiu verificar vírus — clique em “Fazer o download assim mesmo”.',
  ],
  android: [
    'O arquivo vai para a pasta Downloads do celular.',
    'Se abrir o app do Drive, toque em ⋮ e depois em “Fazer download”.',
  ],
  ios: [
    'Toque em “Baixar vídeo” e confirme em “Baixar”.',
    'Abra o app Arquivos › Downloads, toque no vídeo › Compartilhar › “Salvar vídeo” para enviá-lo à galeria.',
    'Se não baixar, use “Abrir no Google Drive” e, no app do Drive, toque em ⋮ › Enviar cópia › “Salvar vídeo”.',
  ],
};

function SocialDot({ id }: { id: (typeof SOCIAL_LINKS)[number]['id'] }) {
  const colorClass =
    id === 'tiktok' ? 'bg-ocean' : id === 'shorts' ? 'bg-vice' : 'bg-sun';
  return <span className={`h-2.5 w-2.5 rounded-full ${colorClass}`} aria-hidden="true" />;
}

interface MediaModalProps {
  video: CatalogItem;
  platform: Platform | null;
  focus?: 'download';
  onClose: () => void;
  onDownloaded: (item: CatalogItem) => void;
}

export function MediaModal({
  video,
  platform,
  focus,
  onClose,
  onDownloaded,
}: MediaModalProps) {
  const [previewState, setPreviewState] = useState<'loading' | 'ready' | 'slow'>('loading');
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const downloadSectionRef = useRef<HTMLDivElement>(null);
  const isImage = video.kind === 'image';

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPreviewState((current) => (current === 'loading' ? 'slow' : current));
    }, 15000);
    return () => window.clearTimeout(timer);
  }, [video.drive_id]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    if (focus === 'download') {
      downloadSectionRef.current?.scrollIntoView({ block: 'start' });
    } else {
      closeButtonRef.current?.focus();
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, focus]);

  const tips = PLATFORM_TIPS[platform ?? 'desktop'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      <button
        type="button"
        aria-label="Fechar"
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />

      <div className="relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-line bg-surface sm:rounded-3xl md:flex-row">
        <div className="relative flex items-center justify-center bg-black md:w-[58%]">
          <div className="relative aspect-[9/16] max-h-[52dvh] w-full md:max-h-[86dvh]">
            {isImage ? (
              <img
                src={driveUrls.thumbnail(video.drive_id, 1600)}
                alt={video.title}
                referrerPolicy="no-referrer"
                onLoad={() => setPreviewState('ready')}
                onError={() => setPreviewState('slow')}
                className="absolute inset-0 h-full w-full object-contain"
              />
            ) : (
              <iframe
                key={video.drive_id}
                src={driveUrls.preview(video.drive_id)}
                title={video.title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                referrerPolicy="no-referrer"
                onLoad={() => setPreviewState('ready')}
                className="absolute inset-0 h-full w-full border-0"
              />
            )}

            {previewState === 'loading' && (
              <div className="skeleton pointer-events-none absolute inset-0" />
            )}

            {previewState === 'slow' && (
              <div className="absolute inset-x-4 bottom-4 rounded-xl border border-line bg-ink/95 p-3 text-xs leading-relaxed text-soft">
                A prévia está demorando ou não está disponível. Isso acontece quando o Drive ainda
                processa o vídeo, atingiu o limite de acessos ou o arquivo não está público.{' '}
                <a
                  href={driveUrls.view(video.drive_id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-sun underline underline-offset-2"
                >
                  Abrir no Google Drive
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="safe-bottom flex min-h-0 flex-1 flex-col overflow-y-auto p-5 md:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
                {isImage ? 'Imagem' : 'Vídeo'}
                {video.hd && <span className="ml-2 text-sun">HD</span>}
              </p>
              <h2 className="mt-1 text-lg font-semibold leading-snug">{video.title}</h2>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="-mr-2 -mt-1 rounded-full p-2 text-muted hover:bg-raised hover:text-white"
            >
              <CloseIcon />
            </button>
          </div>

          <p className="mt-2 text-xs text-muted">
            Prévia não carregou?{' '}
            <a
              href={driveUrls.view(video.drive_id)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-soft underline underline-offset-2"
            >
              Assistir no Google Drive
            </a>
          </p>

          <div ref={downloadSectionRef} className="mt-6 scroll-mt-4">
            <a
              href={driveUrls.download(video.drive_id)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onDownloaded(video)}
              className="vice-gradient flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 font-semibold text-ink transition hover:brightness-110"
            >
              <DownloadIcon className="h-5 w-5" />{' '}
              {isImage ? 'Baixar imagem' : 'Baixar vídeo'}
            </a>

            <a
              href={driveUrls.view(video.drive_id)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-line px-4 py-3 text-sm font-medium text-soft hover:bg-raised"
            >
              <ExternalLinkIcon /> Abrir no Google Drive
            </a>

            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-muted">
              {tips.map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-line pt-5">
            <p className="text-sm font-semibold">Publicar nas redes</p>
            <p className="mt-1 text-xs text-muted">
              Abre a plataforma para você enviar o arquivo baixado.
            </p>
            <div className="mt-3 grid gap-2">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl bg-raised px-4 py-3 text-sm font-medium hover:bg-line"
                >
                  <span className="flex items-center gap-3">
                    <SocialDot id={social.id} />
                    {social.label}
                  </span>
                  <ExternalLinkIcon className="h-4 w-4 text-muted" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
