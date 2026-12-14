import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bug,
  ChevronRight,
  ClipboardCheck,
  Droplets,
  ExternalLink,
  GitCompareArrows,
  Info,
  MapPin,
  Microscope,
  ShieldCheck,
} from 'lucide-react';
import Header from '../components/Header';
import AedesChecklist from '../components/AedesChecklist';
import CompareSymptoms from '../components/CompareSymptoms';
import { AccessibilityBar } from '../components/detail/AccessibilityBar';
import { SectionCard } from '../components/detail/SectionCard';
import { SeverityAlert } from '../components/detail/SeverityAlert';
import { FadeInUp, ScaleOnHover } from '../components/MotionPrimitives';
import { hoverTapProps } from '../components/motionPresets';
import { diseasesData } from '../data/diseases';
import { getDiseaseDetail } from '../data/diseaseDetails';
import { vaccineGroupForDisease } from '../data/vaccines';
import { useHighContrast } from '../hooks/useHighContrast';
import type { NavigateOptions, Tab } from '../hooks/useNavigation';
import { useSpeechNarration } from '../hooks/useSpeechNarration';

interface SobreDengueProps {
  onBack: () => void;
  onNavigate: (tab: Tab, options?: NavigateOptions) => void;
  onOpenDisease: (id: string) => void;
}

const officialLinks = [
  { href: 'https://www.gov.br/saude/pt-br', label: 'Ministério da Saúde (GOV.BR)' },
  { href: 'https://www.butantan.gov.br/', label: 'Instituto Butantan' },
  { href: 'https://www.fiocruz.br/', label: 'Fiocruz (Fundação Oswaldo Cruz)' },
];

// Única lista de doenças do app: nome/categoria/vetor em diseases.ts, textos em diseaseDetails.ts
const DEFAULT_DISEASE_ID = diseasesData[0].id;

export default function SobreDengue({ onBack, onNavigate, onOpenDisease }: SobreDengueProps) {
  const { highContrast, toggleHighContrast } = useHighContrast();
  const [activeId, setActiveId] = useState<string>(DEFAULT_DISEASE_ID);

  const base = diseasesData.find((d) => d.id === activeId) ?? diseasesData[0];
  const detail = getDiseaseDetail(base.id);
  const guide = detail?.guide;
  const vaccineGroup = vaccineGroupForDisease(base.id);

  const narrationText = useMemo(() => {
    if (!guide) return '';
    return [
      `${base.name}.`,
      guide.description,
      `Modo de transmissão: ${guide.transmission}`,
      `Ações de prevenção: ${guide.preventionTips.join('. ')}.`,
      guide.alertNotice,
    ].join(' ');
  }, [base.name, guide]);

  const narration = useSpeechNarration(narrationText);

  return (
    <div
      className="detail-theme min-h-screen bg-dt-bg pb-28 text-dt-text transition-colors duration-300"
      data-contrast={highContrast ? 'high' : undefined}
    >
      <Header title="Guia Epidemiológico & Doenças" onBack={onBack} />

      {/* Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 px-5 pb-14 pt-8 text-white shadow-xl hc:border-b hc:border-yellow-400 hc:bg-black hc:bg-none">
        <div aria-hidden className="pointer-events-none absolute right-2 top-2 opacity-10">
          <Bug size={180} strokeWidth={1} />
        </div>

        <FadeInUp distance={14} className="relative z-10 mx-auto max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/20 px-3.5 py-1.5 text-xs font-black uppercase tracking-wider text-blue-100">
            <ShieldCheck size={14} aria-hidden />
            VOLPI Saúde • Guia Completo de Prevenção
          </span>

          <h2 className="text-2xl font-black tracking-tight sm:text-3xl">Vigilância e Controle de Doenças</h2>

          <p className="text-sm font-medium leading-relaxed text-blue-100">
            Entenda como funcionam os ciclos de transmissão, vetores, formas de prevenção e vacinas de cada uma das
            doenças monitoradas.
          </p>
        </FadeInUp>
      </div>

      <main className="relative z-20 mx-auto -mt-7 max-w-3xl space-y-6 px-4 sm:px-6">
        {/* Seletor de doenças: a pílula azul desliza entre as opções */}
        <FadeInUp distance={16}>
          <section
            aria-label="Selecionar doença"
            className="space-y-3 rounded-3xl border border-dt-border bg-dt-surface p-4 shadow-xl sm:p-5"
          >
            <div className="flex items-center gap-2 px-1 text-xs font-extrabold uppercase tracking-wider text-dt-muted">
              <Info size={14} className="text-blue-600 hc:text-yellow-300" aria-hidden />
              <span>Selecione a doença para consultar</span>
            </div>

            <div role="group" aria-label="Doença" className="scrollbar-none -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
              {diseasesData.map((d) => {
                const active = activeId === d.id;
                return (
                  <motion.button
                    key={d.id}
                    type="button"
                    onClick={() => setActiveId(d.id)}
                    aria-pressed={active}
                    whileTap={{ scale: 0.94 }}
                    className={`focus-ring relative min-h-11 shrink-0 rounded-2xl border px-4 py-2.5 text-sm font-black whitespace-nowrap transition-colors duration-300 ${
                      active
                        ? 'border-blue-600 text-white hc:border-yellow-400 hc:text-black'
                        : 'border-dt-border bg-dt-surface-2 text-dt-text hover:border-slate-300'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="diseasePill"
                        className="absolute inset-0 rounded-2xl bg-blue-600 shadow-md shadow-blue-600/20 hc:bg-yellow-300"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{d.name}</span>
                  </motion.button>
                );
              })}
            </div>
          </section>
        </FadeInUp>

        <AccessibilityBar narration={narration} highContrast={highContrast} onToggleContrast={toggleHighContrast} />

        {/* Quadro da doença selecionada: sai e entra a cada troca */}
        {detail && guide && (
          <AnimatePresence mode="wait">
            <motion.div
              key={base.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* Navegação cruzada */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <motion.button
                  type="button"
                  onClick={() => onOpenDisease(base.id)}
                  {...hoverTapProps}
                  className="focus-ring flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-blue-600 px-4 py-3 text-left text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-blue-500 hc:bg-yellow-300 hc:text-black"
                >
                  <span>
                    <span className="block text-sm font-extrabold">Ver detalhes completos</span>
                    <span className="block text-xs font-medium opacity-90">Sintomas, gravidade e recuperação</span>
                  </span>
                  <ArrowRight size={18} aria-hidden className="shrink-0" />
                </motion.button>

                {vaccineGroup && detail.vaccine.available ? (
                  <motion.button
                    type="button"
                    onClick={() => onNavigate('vacinas', { vaccine: vaccineGroup.id })}
                    {...hoverTapProps}
                    className="focus-ring flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-dt-border bg-dt-surface px-4 py-3 text-left shadow-sm transition-colors hover:border-blue-400"
                  >
                    <span className="flex items-center gap-3">
                      <MapPin size={20} aria-hidden className="shrink-0 text-blue-600 hc:text-yellow-300" />
                      <span>
                        <span className="block text-sm font-extrabold">Encontrar UBS para esta vacina</span>
                        <span className="block text-xs font-medium text-dt-muted">Vacina de {vaccineGroup.label}</span>
                      </span>
                    </span>
                    <ArrowRight size={18} aria-hidden className="shrink-0 text-dt-muted" />
                  </motion.button>
                ) : (
                  <SeverityAlert compact tone="info" title="Sem vacina disponível">
                    {detail.vaccine.details}
                  </SeverityAlert>
                )}
              </div>

              <SectionCard id="transmissao" title={base.name} icon={Droplets} tone="blue">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-dt-border bg-dt-surface-2 px-3 py-1 text-xs font-bold text-dt-muted">
                    {base.category}
                  </span>
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-black text-blue-700 hc:border-yellow-400 hc:bg-zinc-800 hc:text-yellow-300">
                    Vetor: {base.vector}
                  </span>
                </div>

                <p className="text-sm leading-relaxed">{guide.description}</p>

                <div className="flex items-start gap-3 rounded-2xl border border-dt-border bg-dt-surface-2 p-4">
                  <Bug size={22} aria-hidden className="mt-0.5 shrink-0 text-blue-600 hc:text-yellow-300" />
                  <div className="space-y-0.5">
                    <span className="text-xs font-black uppercase tracking-wider text-dt-muted">Modo de transmissão</span>
                    <p className="text-sm font-semibold leading-relaxed">{guide.transmission}</p>
                  </div>
                </div>
              </SectionCard>

              <SectionCard id="agentes" title="Sorotipos e Genótipos" icon={Microscope} tone="teal">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {guide.serotypes.map((s) => (
                    <ScaleOnHover
                      key={s.name}
                      scale={1.03}
                      lift={-2}
                      className="flex items-center gap-2.5 rounded-2xl border border-dt-border bg-dt-surface-2 p-3.5"
                    >
                      <span aria-hidden className={`h-3 w-3 shrink-0 rounded-full ${s.color}`} />
                      <span className="text-sm font-extrabold">{s.name}</span>
                    </ScaleOnHover>
                  ))}
                </div>
              </SectionCard>

              <SectionCard id="prevencao" title="Ações de Prevenção e Mitigação" icon={ShieldCheck} tone="emerald">
                <ul className="space-y-2">
                  {guide.preventionTips.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3 text-sm leading-relaxed text-slate-700 hc:border-yellow-400/40 hc:bg-zinc-800 hc:text-yellow-100"
                    >
                      <ShieldCheck size={18} aria-hidden className="mt-0.5 shrink-0 text-emerald-600 hc:text-yellow-300" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </SectionCard>

              <SeverityAlert tone={detail.alert.tone} title="Fique atento">
                {guide.alertNotice}
              </SeverityAlert>
            </motion.div>
          </AnimatePresence>
        )}

        {/* Comparativo entre as doenças do Aedes e a Febre Amarela */}
        <SectionCard
          id="comparativo"
          title="Comparativo rápido de sinais"
          icon={GitCompareArrows}
          tone="amber"
        >
          <CompareSymptoms selectedDiseaseId={base.id} onOpenDisease={onOpenDisease} />
        </SectionCard>

        {/* Checklist contra o Aedes */}
        <SectionCard id="vistoria" title="Checklist: vistoria contra o Aedes aegypti" icon={ClipboardCheck} tone="emerald">
          <AedesChecklist />
        </SectionCard>

        {/* Canais oficiais */}
        <SectionCard id="canais" title="Canais Oficiais de Saúde" icon={ExternalLink} tone="blue">
          <div className="space-y-2.5">
            {officialLinks.map((link) => (
              <motion.a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className="focus-ring group flex min-h-12 items-center justify-between rounded-2xl border border-dt-border bg-dt-surface-2 p-4 transition-colors hover:border-blue-300"
              >
                <span className="text-sm font-extrabold group-hover:text-blue-700 hc:group-hover:text-yellow-100">
                  {link.label}
                </span>
                <ChevronRight size={16} aria-hidden className="text-dt-muted transition-transform group-hover:translate-x-1" />
              </motion.a>
            ))}
          </div>
        </SectionCard>
      </main>
    </div>
  );
}
