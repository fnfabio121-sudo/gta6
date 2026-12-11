import { useCallback, useEffect, useState } from 'react';
import { BonusPage } from './components/BonusPage';
import { Header } from './components/Header';
import { Library } from './components/Library';
import type { FilterKind } from './lib/drive';

interface RouteState {
  pathname: string;
  query: string;
  kind: FilterKind;
}

function readRouteFromLocation(): RouteState {
  const url = new URL(window.location.href);
  const tipo = url.searchParams.get('tipo');
  const kind: FilterKind =
    tipo === 'imagem' ? 'image' : tipo === 'video' ? 'video' : 'all';
  const query = url.searchParams.get('q') ?? '';
  return {
    pathname: url.pathname,
    query,
    kind,
  };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => readRouteFromLocation());

  const navigate = useCallback((href: string) => {
    const target = new URL(href, window.location.origin);
    window.history.pushState(null, '', target.pathname + target.search);
    setRoute(readRouteFromLocation());
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(readRouteFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isBonus = route.pathname === '/bonus' || route.pathname === '/bonus/';

  useEffect(() => {
    document.title = isBonus ? 'Bônus · ACERVO GTA VI' : 'ACERVO GTA VI';
  }, [isBonus]);

  return (
    <>
      <Header onNavigate={navigate} />
      {isBonus ? (
        <BonusPage onNavigate={navigate} />
      ) : (
        <main>
          <Library initialQuery={route.query} initialKind={route.kind} />
        </main>
      )}
    </>
  );
}
