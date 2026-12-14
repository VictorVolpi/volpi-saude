import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BookOpenCheck,
  Bug,
  CheckCircle2,
  HeartPulse,
  Layers,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import DiseaseCard from '../components/DiseaseCard';
import {
  AnimatedCounter,
  FadeInUp,
  Float,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import { hoverTapProps } from '../components/motionPresets';
import { diseasesData, matchesDiseaseSearch } from '../data/diseases';
import type { Tab } from '../hooks/useNavigation';

interface HomeProps {
  onNavigate: (tab: Tab) => void;
  onOpenDisease: (id: string) => void;
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  selectedCategory: string;
  onSelectedCategoryChange: (value: string) => void;
}

// Os chips usam termos que a busca realmente encontra (nome, vetor, categoria ou palavras-chave).
const QUICK_SEARCHES: { label: string; term: string }[] = [
  { label: 'Aedes aegypti', term: 'Aedes aegypti' },
  { label: 'Vacina SUS', term: 'vacina' },
  { label: 'Sintomas da Dengue', term: 'dengue' },
  { label: 'Febre Amarela', term: 'Febre Amarela' },
  { label: 'Microcefalia', term: 'microcefalia' },
];

// Indicadores derivados dos dados (nada fixo no texto).
const TOTAL_DISEASES = diseasesData.length;
const AEDES_DISEASES = diseasesData.filter((d) => d.vector.toLowerCase().includes('aedes')).length;
const TOTAL_CATEGORIES = new Set(diseasesData.map((d) => d.category)).size;

const STATS = [
  { value: AEDES_DISEASES, label: 'doenças do Aedes aegypti', icon: Bug, color: 'text-amber-300' },
  { value: TOTAL_DISEASES, label: 'doenças no guia', icon: BookOpenCheck, color: 'text-sky-300' },
  { value: TOTAL_CATEGORIES, label: 'categorias de vigilância', icon: Layers, color: 'text-emerald-300' },
] as const;

export default function Home({
  onNavigate,
  onOpenDisease,
  searchTerm,
  onSearchTermChange,
  selectedCategory,
  onSelectedCategoryChange,
}: HomeProps) {
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    diseasesData.forEach((d) => counts.set(d.category, (counts.get(d.category) ?? 0) + 1));
    return [
      { id: 'todas', label: 'Todas', count: diseasesData.length },
      ...Array.from(counts, ([id, count]) => ({ id, label: id, count })),
    ];
  }, []);

  const filteredDiseases = useMemo(
    () =>
      diseasesData.filter(
        (disease) =>
          matchesDiseaseSearch(disease, searchTerm) &&
          (selectedCategory === 'todas' || disease.category === selectedCategory)
      ),
    [searchTerm, selectedCategory]
  );

  const clearFilters = () => {
    onSearchTermChange('');
    onSelectedCategoryChange('todas');
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-28 text-slate-800">
      {/* HERO */}
      <header className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-indigo-900 to-slate-900 pb-24 pt-8 text-white shadow-2xl sm:pb-28 sm:pt-10">
        <Float
          y={22}
          x={14}
          scale={0.06}
          duration={9}
          className="pointer-events-none absolute right-1/4 top-0 h-[500px] w-[500px] rounded-full bg-blue-500/15 blur-3xl"
          aria-hidden
        />
        <Float
          y={18}
          x={-16}
          scale={0.08}
          duration={11}
          delay={1.5}
          className="pointer-events-none absolute -bottom-28 -left-20 h-[450px] w-[450px] rounded-full bg-indigo-500/20 blur-3xl"
          aria-hidden
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]"
        />

        <div className="relative z-10 mx-auto max-w-7xl space-y-7 px-4 sm:px-6 lg:px-8">
          {/* Barra superior */}
          <FadeInUp distance={12} className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/20 px-3.5 py-2 text-xs font-black tracking-wider text-blue-100 shadow-md backdrop-blur-md sm:text-sm">
              <Activity className="h-4 w-4 text-blue-300" aria-hidden />
              <span>VOLPI SAÚDE • CENTRAL EPIDEMIOLÓGICA</span>
            </div>

            <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-blue-100 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
              <span>Guia Epidemiológico • Diretrizes SUS 2026</span>
            </div>
          </FadeInUp>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Título, texto e métricas */}
            <div className="space-y-5 lg:col-span-7">
              <FadeInUp delay={0.05} className="flex items-start gap-4">
                <div className="mt-1 hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur-md sm:flex">
                  <ShieldCheck size={30} className="text-sky-200" aria-hidden />
                </div>
                <h1 className="text-balance text-3xl font-black leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                  Central de Controle{' '}
                  <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-emerald-200 bg-clip-text text-transparent">
                    Epidemiológico
                  </span>
                </h1>
              </FadeInUp>

              <FadeInUp delay={0.12}>
                <p className="max-w-2xl text-sm font-medium leading-relaxed text-blue-100 sm:text-base">
                  Plataforma integrada de inteligência e vigilância em saúde sobre <strong>Arboviroses</strong> e{' '}
                  <strong>Doenças Respiratórias</strong>. Consulte vetores transmissores, formas de mitigação,
                  manifestações clínicas e vacinação no SUS.
                </p>
              </FadeInUp>

              <StaggerContainer delayChildren={0.2} className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
                {STATS.map(({ value, label, icon: Icon, color }) => (
                  <StaggerItem
                    key={label}
                    className="rounded-2xl border border-white/15 bg-white/10 p-3 shadow-sm backdrop-blur-md sm:p-4"
                  >
                    <Icon size={18} className={color} aria-hidden />
                    <AnimatedCounter value={value} className="mt-1 block text-3xl font-black tabular-nums sm:text-4xl" />
                    <span className="block text-xs font-semibold leading-snug text-blue-100 sm:text-sm">{label}</span>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>

            {/* Alerta preventivo do Aedes aegypti */}
            <div className="lg:col-span-5">
              <Float y={7} duration={7} delay={0.4}>
                <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-white/15 via-white/10 to-white/5 p-5 pl-6 shadow-2xl backdrop-blur-2xl sm:p-6 sm:pl-7">
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-amber-300 to-orange-500"
                  />
                  <div aria-hidden className="pointer-events-none absolute -right-4 -top-4 opacity-10">
                    <Bug size={120} />
                  </div>

                  <div className="relative space-y-3.5">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300 sm:text-sm">
                      <Zap size={18} className="text-amber-400" aria-hidden />
                      <span>Alerta de Vigilância Comunitária</span>
                    </div>

                    <h2 className="text-xl font-black sm:text-2xl">Aedes aegypti sob Controle</h2>

                    <p className="text-sm font-medium leading-relaxed text-blue-100">
                      Mosquito vetor responsável pela transmissão simultânea da{' '}
                      <strong>Dengue, Zika, Chikungunya e Febre Amarela Urbana</strong>.
                    </p>

                    <ul className="space-y-1.5 text-sm font-semibold text-white">
                      {['Vistorie seu quintal semanalmente', 'Elimine focos de água parada'].map((tip) => (
                        <li key={tip} className="flex items-center gap-2">
                          <CheckCircle2 size={16} className="shrink-0 text-emerald-300" aria-hidden />
                          {tip}
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <motion.button
                        type="button"
                        onClick={() => onNavigate('sobre')}
                        {...hoverTapProps}
                        className="focus-ring-dark inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-900 shadow-lg shadow-amber-500/20 transition-colors hover:bg-amber-300"
                      >
                        <span>Conhecer ciclo do vetor</span>
                        <ArrowRight size={16} aria-hidden />
                      </motion.button>

                      <span className="rounded-full border border-amber-400/30 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-200">
                        Prevenção Nacional
                      </span>
                    </div>
                  </div>
                </div>
              </Float>
            </div>
          </div>
        </div>
      </header>

      {/* CONTEÚDO */}
      <main className="relative z-20 mx-auto -mt-9 max-w-7xl space-y-6 px-4 sm:-mt-11 sm:px-6 lg:px-8">
        {/* Busca (fixa no topo ao rolar a lista) */}
        <FadeInUp distance={16} className="sticky top-2 z-30">
          <div className="relative rounded-3xl shadow-2xl">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5 text-blue-600">
              <Search className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
            </div>

            <label htmlFor="busca-doencas" className="sr-only">
              Buscar por doença, vetor ou sintoma
            </label>
            <input
              id="busca-doencas"
              type="search"
              placeholder="Buscar doença, vetor ou sintoma…"
              value={searchTerm}
              onChange={(e) => onSearchTermChange(e.target.value)}
              className="w-full rounded-3xl border border-slate-200/90 bg-white py-4 pl-12 pr-12 text-base font-semibold text-slate-800 shadow-md transition-all duration-300 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 sm:py-5 sm:pl-14 [&::-webkit-search-cancel-button]:hidden"
            />

            <AnimatePresence>
              {searchTerm && (
                <motion.button
                  key="clear"
                  type="button"
                  onClick={() => onSearchTermChange('')}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  whileTap={{ scale: 0.85 }}
                  className="focus-ring absolute right-2.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Limpar busca"
                >
                  <X className="h-5 w-5" aria-hidden />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </FadeInUp>

        {/* Busca rápida + atalhos */}
        <FadeInUp className="space-y-4">
          <div className="scrollbar-none -mx-4 flex items-center gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <span className="flex shrink-0 items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Sparkles size={14} className="text-amber-500" aria-hidden /> Busca rápida
            </span>
            {QUICK_SEARCHES.map((chip) => {
              const active = searchTerm === chip.term;
              return (
                <motion.button
                  key={chip.label}
                  type="button"
                  onClick={() => onSearchTermChange(active ? '' : chip.term)}
                  aria-pressed={active}
                  {...hoverTapProps}
                  className={`focus-ring min-h-10 shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
                  }`}
                >
                  {chip.label}
                </motion.button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <motion.button
              type="button"
              onClick={() => onNavigate('vacinas')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="focus-ring group flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm transition-colors hover:border-blue-400"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                  <MapPin size={20} aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-extrabold text-slate-800">Encontrar UBS mais próxima</span>
                  <span className="block text-xs font-medium text-slate-500">Vacinas e postos de imunização</span>
                </span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-1" aria-hidden />
            </motion.button>

            <motion.button
              type="button"
              onClick={() => onNavigate('sobre')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="focus-ring group flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left shadow-sm transition-colors hover:border-emerald-400"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                  <ShieldCheck size={20} aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-extrabold text-slate-800">Guia de Prevenção</span>
                  <span className="block text-xs font-medium text-slate-500">Vetores e como combatê-los</span>
                </span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-1" aria-hidden />
            </motion.button>
          </div>
        </FadeInUp>

        {/* Guia de doenças */}
        <section className="space-y-4 pt-3" aria-labelledby="guia-heading">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h2
              id="guia-heading"
              className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-slate-600"
            >
              <HeartPulse size={16} className="text-blue-600" aria-hidden />
              <span>Guia de Saúde e Transmissão</span>
            </h2>

            <span aria-live="polite" className="rounded-full bg-slate-200/70 px-3.5 py-1 text-xs font-bold text-slate-600">
              {filteredDiseases.length} {filteredDiseases.length === 1 ? 'encontrada' : 'encontradas'}
            </span>
          </div>

          {/* Filtros: a pílula azul desliza entre as categorias */}
          <div
            role="group"
            aria-label="Filtrar por categoria"
            className="scrollbar-none -mx-4 flex items-center gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectedCategoryChange(cat.id)}
                  aria-pressed={active}
                  whileTap={{ scale: 0.95 }}
                  className={`focus-ring relative flex min-h-11 shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-extrabold whitespace-nowrap transition-colors duration-300 ${
                    active
                      ? 'border-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="categoryPill"
                      className="absolute inset-0 rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/30"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                  <span
                    className={`relative z-10 rounded-full px-2 py-0.5 text-xs font-bold ${
                      active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {cat.count}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {filteredDiseases.length > 0 ? (
            <StaggerContainer
              inView
              stagger={0.06}
              className="relative grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {filteredDiseases.map((disease) => (
                  <StaggerItem key={disease.id} layout exit="exit">
                    <DiseaseCard disease={disease} onOpen={onOpenDisease} />
                  </StaggerItem>
                ))}
              </AnimatePresence>
            </StaggerContainer>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-3 rounded-3xl border-2 border-dashed border-slate-300 bg-white/80 p-8 text-center sm:p-10"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
                <ShieldAlert className="h-7 w-7" aria-hidden />
              </div>
              <h3 className="text-base font-extrabold text-slate-800">Nenhuma doença encontrada</h3>
              <p className="mx-auto max-w-sm text-sm font-medium text-slate-500">
                Não encontramos registros para o termo ou filtro selecionado. Tente uma destas buscas:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_SEARCHES.slice(0, 3).map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => {
                      onSelectedCategoryChange('todas');
                      onSearchTermChange(chip.term);
                    }}
                    className="focus-ring min-h-10 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="focus-ring mt-1 inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-600 transition-colors hover:bg-blue-100"
              >
                Limpar filtros
              </button>
            </motion.div>
          )}
        </section>
      </main>
    </div>
  );
}
