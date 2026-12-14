import { useCallback, useEffect, useState } from 'react';
import { diseasesData } from '../data/diseases';
import { isVaccineGroup } from '../data/vaccines';

export type Tab = 'home' | 'vacinas' | 'sobre' | 'devs';

const TABS: readonly Tab[] = ['home', 'vacinas', 'sobre', 'devs'];

interface Route {
  tab: Tab;
  diseaseId: string | null;
  /** Grupo de vacina pré-selecionado na aba Vacinas (ex.: "dengue"). */
  vaccine: string | null;
}

export interface NavigateOptions {
  vaccine?: string;
}

const HOME_ROUTE: Route = { tab: 'home', diseaseId: null, vaccine: null };

/** Marca as entradas do histórico criadas por este app (via pushState). */
const HISTORY_MARKER = { volpi: true };

/**
 * URL ⇄ rota:
 *   /                              → Início
 *   /?tab=vacinas                  → aba (vacinas | sobre | devs)
 *   /?tab=vacinas&vacina=dengue    → Vacinas já filtrada por uma vacina
 *   /?doenca=dengue                → detalhe de uma doença (id de data/diseases.ts)
 * Valores desconhecidos caem em Início (links antigos/inválidos não quebram o app).
 */
function readRoute(): Route {
  const params = new URLSearchParams(window.location.search);

  const disease = params.get('doenca');
  if (disease && diseasesData.some((d) => d.id === disease)) {
    return { tab: 'home', diseaseId: disease, vaccine: null };
  }

  const tab = params.get('tab');
  if (!TABS.includes(tab as Tab)) return HOME_ROUTE;

  const vaccine = params.get('vacina');
  return {
    tab: tab as Tab,
    diseaseId: null,
    vaccine: tab === 'vacinas' && isVaccineGroup(vaccine) ? vaccine : null,
  };
}

function routeToUrl(route: Route): string {
  const params = new URLSearchParams();
  if (route.diseaseId) {
    params.set('doenca', route.diseaseId);
  } else if (route.tab !== 'home') {
    params.set('tab', route.tab);
    if (route.tab === 'vacinas' && route.vaccine) params.set('vacina', route.vaccine);
  }

  const query = params.toString();
  return `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
}

/**
 * Estado de navegação centralizado, sincronizado com a History API nativa
 * (sem react-router). O botão "Voltar" do navegador/celular fecha o detalhe
 * ou retorna à tela anterior, e `window.location.href` é sempre um link
 * compartilhável da tela atual.
 *
 * A doença aberta vive aqui (e não na Home) para que o BottomNav possa
 * fechá-la e o AnimatePresence do App anime a entrada/saída.
 * O scroll para o topo é feito no App, após a animação de saída.
 */
export function useNavigation() {
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    const onPopState = () => setRoute(readRoute());
    window.addEventListener('popstate', onPopState);

    // O App controla o scroll (volta ao topo a cada troca de tela).
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.history.scrollRestoration = previous;
    };
  }, []);

  const go = useCallback((next: Route) => {
    const url = routeToUrl(next);
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    // Evita entradas duplicadas no histórico ao tocar na tela em que já está.
    if (url !== current) window.history.pushState(HISTORY_MARKER, '', url);
    setRoute(next);
  }, []);

  const navigate = useCallback(
    (tab: Tab, options?: NavigateOptions) =>
      go({
        tab,
        diseaseId: null,
        vaccine: tab === 'vacinas' && isVaccineGroup(options?.vaccine) ? options.vaccine : null,
      }),
    [go]
  );

  const openDisease = useCallback((id: string) => go({ tab: 'home', diseaseId: id, vaccine: null }), [go]);

  const closeDisease = useCallback(() => {
    if (window.history.state?.volpi) {
      // O detalhe foi aberto dentro do app: voltar no histórico (dispara popstate).
      window.history.back();
    } else {
      // Entrou direto por um link compartilhado: não há "tela anterior" do app.
      window.history.replaceState(HISTORY_MARKER, '', routeToUrl(HOME_ROUTE));
      setRoute(HOME_ROUTE);
    }
  }, []);

  return {
    currentTab: route.tab,
    selectedDiseaseId: route.diseaseId,
    vaccineFilter: route.vaccine,
    navigate,
    openDisease,
    closeDisease,
  };
}
