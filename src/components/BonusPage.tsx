import type { MouseEvent } from 'react';
import { CheckIcon } from './Icons';

interface BonusPageProps {
  onNavigate: (href: string) => void;
}

const BONUS_4_ITEMS = [
  'Modelo 100% pronto',
  'Não é afiliado',
  'Não é Shopee',
  'Não é TikTok Shop',
  'Copie e cole para vender todos os dias',
] as const;

export function BonusPage({ onNavigate }: BonusPageProps) {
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
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6">
      <h1 className="font-display text-3xl uppercase tracking-wide sm:text-4xl">
        Seus <span className="vice-text">bônus</span>
      </h1>
      <p className="mt-1 text-sm text-muted">
        Conteúdos extras para turbinar seus perfis.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <article className="relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="vice-gradient rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink">
              Bônus 1
            </span>
          </div>
          <h2 className="mt-4 text-lg font-semibold leading-snug">
            50.000 Cortes Virais
          </h2>
          <p className="mt-0.5 text-sm font-medium text-sun">
            Biblioteca massiva pronta
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Uma coletânea gigantesca de cortes super virais já editados dos maiores podcasts,
            streamers e canais do mundo para você diversificar seu perfil e ganhar em nichos
            variados.
          </p>
          <div className="mt-5 pt-1">
            <span className="inline-flex rounded-lg border border-line px-4 py-2 text-sm text-muted">
              Em breve
            </span>
          </div>
        </article>

        <article className="relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="vice-gradient rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink">
              Bônus 2
            </span>
          </div>
          <h2 className="mt-4 text-lg font-semibold leading-snug">
            +500 Imagens do GTA VI em Ultra 4K
          </h2>
          <p className="mt-0.5 text-sm font-medium text-sun">
            Aumente ainda mais a retenção
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Além dos vídeos e cortes do GTA VI, ganhe acesso a um pack exclusivo de imagens
            ultra-realistas em alta definição para criar capas irresistíveis e posts complementares
            de grande impacto.
          </p>
          <div className="mt-5 pt-1">
            <a
              href="/?tipo=imagem"
              onClick={handleLinkClick('/?tipo=imagem')}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-white/90"
            >
              Ver imagens
            </a>
          </div>
        </article>

        <article className="relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="vice-gradient rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink">
              Bônus 3
            </span>
          </div>
          <h2 className="mt-4 text-lg font-semibold leading-snug">
            Aprenda a Criar do Zero
          </h2>
          <p className="mt-0.5 text-sm font-medium text-sun">
            Crie seus próprios vídeos com IA
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Vídeo aula ensinando passo a passo como fazer seus próprios vídeos altamente virais de
            GTA VI utilizando as melhores ferramentas de Inteligência Artificial do mercado.
          </p>
          <div className="mt-5 pt-1">
            <span className="inline-flex rounded-lg border border-line px-4 py-2 text-sm text-muted">
              Em breve
            </span>
          </div>
        </article>

        <article className="relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="vice-gradient rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink">
              Bônus 4
            </span>
          </div>
          <h2 className="mt-4 text-lg font-semibold leading-snug">
            Ganhe uma estrutura pronta de Infoproduto
          </h2>
          <p className="mt-0.5 text-sm font-medium text-sun">
            Venda um produto sobre GTA VI com 100% de lucro
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-soft">
            {BONUS_4_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-ocean/15 text-ocean">
                  <CheckIcon className="h-2.5 w-2.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-5 pt-1">
            <span className="inline-flex rounded-lg border border-line px-4 py-2 text-sm text-muted">
              Em breve
            </span>
          </div>
        </article>
      </div>
    </main>
  );
}
