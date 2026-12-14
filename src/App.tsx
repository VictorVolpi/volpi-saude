import { useCallback, useState } from 'react';
import { AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion';
import { useNavigation, type NavigateOptions, type Tab } from './hooks/useNavigation';
import BottomNav from './components/BottomNav';
import { PageTransition } from './components/MotionPrimitives';

import Home from './pages/Home';
import Vacinas from './pages/Vacinas';
import SobreDengue from './pages/SobreDoencas';
import Devs from './pages/Devs';
import DiseaseDetailPage from './pages/DiseaseDetailPage';

export default function App() {
  const { currentTab, selectedDiseaseId, vaccineFilter, navigate, openDisease, closeDisease } = useNavigation();
  const reduceMotion = useReducedMotion();

  // Filtros da Home vivem aqui para sobreviverem à troca de abas / abertura de detalhes.
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('todas');

  // A chave muda com o filtro de vacina para a tela Vacinas reiniciar com o filtro vindo do link/atalho
  const viewKey = selectedDiseaseId
    ? `disease:${selectedDiseaseId}`
    : vaccineFilter
      ? `${currentTab}:${vaccineFilter}`
      : currentTab;

  const scrollToTop = useCallback(
    (smooth: boolean) => {
      window.scrollTo({ top: 0, left: 0, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
    },
    [reduceMotion]
  );

  // Tocar na aba já ativa (sem detalhe aberto) apenas rola suavemente ao topo.
  const handleNavigate = useCallback(
    (tab: Tab, options?: NavigateOptions) => {
      if (tab === currentTab && !selectedDiseaseId && !options) {
        scrollToTop(true);
        return;
      }
      navigate(tab, options);
    },
    [currentTab, selectedDiseaseId, navigate, scrollToTop]
  );

  const renderView = () => {
    if (selectedDiseaseId) {
      return (
        <PageTransition key={viewKey} variant="detail">
          <DiseaseDetailPage diseaseId={selectedDiseaseId} onBack={closeDisease} />
        </PageTransition>
      );
    }

    const goHome = () => navigate('home');

    return (
      <PageTransition key={viewKey}>
        {currentTab === 'vacinas' ? (
          <Vacinas onBack={goHome} initialGroup={vaccineFilter} />
        ) : currentTab === 'sobre' ? (
          <SobreDengue onBack={goHome} onNavigate={handleNavigate} onOpenDisease={openDisease} />
        ) : currentTab === 'devs' ? (
          <Devs onBack={goHome} />
        ) : (
          <Home
            onNavigate={handleNavigate}
            onOpenDisease={openDisease}
            searchTerm={searchTerm}
            onSearchTermChange={setSearchTerm}
            selectedCategory={selectedCategory}
            onSelectedCategoryChange={setSelectedCategory}
          />
        )}
      </PageTransition>
    );
  };

  return (
    // reducedMotion="user": respeita prefers-reduced-motion (desliga transform/layout, mantém fades)
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-slate-100 font-sans text-slate-800 antialiased selection:bg-blue-600 selection:text-white">
        {/* A nova tela só entra depois que a anterior sai; o scroll volta ao topo nesse intervalo */}
        <AnimatePresence mode="wait" onExitComplete={() => scrollToTop(false)}>
          {renderView()}
        </AnimatePresence>

        {/* Fica fora do AnimatePresence: nunca é recriada nem herda transform */}
        <BottomNav currentTab={currentTab} onNavigate={handleNavigate} />
      </div>
    </MotionConfig>
  );
}
