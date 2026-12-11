import type { MouseEvent } from 'react';
import { PlayIcon } from './Icons';

interface HeaderProps {
  onNavigate: (href: string) => void;
}

export function Header({ onNavigate }: HeaderProps) {
  const handleLinkClick = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <a
            href="/"
            onClick={handleLinkClick('/')}
            className="group inline-flex min-w-0 items-center gap-2.5"
            aria-label="ACERVO GTA VI"
          >
            <span className="vice-gradient grid h-8 w-8 place-items-center rounded-lg text-ink shadow-[0_0_24px_-6px_var(--color-vice)]">
              <PlayIcon className="h-4 w-4" />
            </span>
            <span className="font-display truncate text-base uppercase leading-none tracking-wide sm:text-xl">
              ACERVO GTA VI
            </span>
          </a>
        </div>

        <nav className="flex items-center gap-1 text-sm">
          <a
            href="/"
            onClick={handleLinkClick('/')}
            className="whitespace-nowrap rounded-lg px-3 py-2 text-soft hover:bg-raised hover:text-white"
          >
            Vídeos
          </a>
          <a
            href="/bonus"
            onClick={handleLinkClick('/bonus')}
            className="whitespace-nowrap rounded-lg px-3 py-2 text-soft hover:bg-raised hover:text-white"
          >
            Bônus
          </a>
        </nav>
      </div>
    </header>
  );
}
