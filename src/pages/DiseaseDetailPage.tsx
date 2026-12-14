import { useMemo } from 'react';
import { Activity, HeartPulse, Shield, Stethoscope, Syringe } from 'lucide-react';
import Header from '../components/Header';
import { AccessibilityBar } from '../components/detail/AccessibilityBar';
import { DetailHero } from '../components/detail/DetailHero';
import { EvidenceFigure } from '../components/detail/EvidenceFigure';
import { SectionCard } from '../components/detail/SectionCard';
import { SectionNav, type SectionNavItem } from '../components/detail/SectionNav';
import { SeverityAlert } from '../components/detail/SeverityAlert';
import { SeverityTabs } from '../components/detail/SeverityTabs';
import { SymptomCard } from '../components/detail/SymptomCard';
import { VaccineStatus } from '../components/detail/VaccineStatus';
import { diseasesData } from '../data/diseases';
import { getDiseaseDetail } from '../data/diseaseDetails';
import { useHighContrast } from '../hooks/useHighContrast';
import { useSpeechNarration } from '../hooks/useSpeechNarration';

interface DiseaseDetailPageProps {
  diseaseId: string;
  onBack: () => void;
}

const SECTIONS: readonly SectionNavItem[] = [
  { id: 'sintomas', label: 'Sintomas' },
  { id: 'prevencao', label: 'Prevenção' },
  { id: 'gravidade', label: 'Gravidade' },
  { id: 'vacina', label: 'Vacina' },
  { id: 'recuperacao', label: 'Recuperação' },
];

/** Página única, orientada a dados, para as 6 doenças (substitui as antigas Detalhes*.tsx). */
export default function DiseaseDetailPage({ diseaseId, onBack }: DiseaseDetailPageProps) {
  const base = diseasesData.find((d) => d.id === diseaseId);
  const detail = getDiseaseDetail(diseaseId);
  const { highContrast, toggleHighContrast } = useHighContrast();

  // Texto da audiodescrição, montado a partir dos mesmos dados exibidos na tela
  const narrationText = useMemo(() => {
    if (!base || !detail) return '';
    return [
      `Iniciando audiodescrição da página de ${base.name}.`,
      `Categoria: ${base.category}.`,
      `Vetor transmissor: ${detail.vector}.`,
      `Sintomas principais: ${detail.symptoms.join('. ')}.`,
      `Formas de mitigação e prevenção: ${detail.mitigation.join('. ')}.`,
      `Graus e formas clínicas: ${detail.severity.map((s) => s.title).join(', ')}.`,
      `Informações sobre a vacina: ${detail.vaccine.label}. ${detail.vaccine.details}`,
      `Probabilidade de melhora: ${detail.recovery}`,
      `${detail.alert.title}. ${detail.alert.body}`,
    ].join(' ');
  }, [base, detail]);

  const narration = useSpeechNarration(narrationText);

  if (!base || !detail) {
    return (
      <div className="detail-theme min-h-screen bg-dt-bg pb-28 text-dt-text">
        <Header title="Doença não encontrada" onBack={onBack} />
        <p className="mx-auto max-w-xl p-6 text-center text-sm">
          Não encontramos informações para esta doença. Volte ao início e escolha outra opção.
        </p>
      </div>
    );
  }

  return (
    <div
      className="detail-theme min-h-screen bg-dt-bg pb-28 text-dt-text transition-colors duration-300"
      data-contrast={highContrast ? 'high' : undefined}
    >
      <Header title={base.name} subtitle={`Vetor: ${detail.vector}`} onBack={onBack} />

      <main className="mx-auto max-w-4xl space-y-5 px-4 py-5 sm:px-6 sm:py-6">
        <AccessibilityBar narration={narration} highContrast={highContrast} onToggleContrast={toggleHighContrast} />

        <DetailHero
          name={base.name}
          category={base.category}
          vector={detail.vector}
          imageUrl={base.imageUrl}
          imageAlt={detail.heroAlt}
        />

        <SectionNav items={SECTIONS} />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <SectionCard id="sintomas" title="Sintomas Principais" icon={Stethoscope} tone="red">
              <SymptomCard symptoms={detail.symptoms} />
              <EvidenceFigure {...detail.symptomsFigure} />
            </SectionCard>

            <SectionCard id="prevencao" title="Mitigação e Prevenção" icon={Shield} tone="emerald">
              <ul className="space-y-2">
                {detail.mitigation.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3 text-sm leading-relaxed text-slate-700 hc:border-yellow-400/40 hc:bg-zinc-800 hc:text-yellow-100"
                  >
                    <Shield size={18} aria-hidden className="mt-0.5 shrink-0 text-emerald-600 hc:text-yellow-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <EvidenceFigure {...detail.mitigationFigure} />
            </SectionCard>

          <SectionCard
            id="gravidade"
            title="Graus e Formas Clínicas"
            icon={Activity}
            tone="amber"
            className="md:col-span-2"
          >
            <SeverityTabs levels={detail.severity} />
            <EvidenceFigure {...detail.severityFigure} />
          </SectionCard>

          <SectionCard id="vacina" title="Vacinação" icon={Syringe} tone="blue">
            <VaccineStatus {...detail.vaccine} />
            {detail.vaccineFigure && <EvidenceFigure {...detail.vaccineFigure} />}
          </SectionCard>

          <SectionCard id="recuperacao" title="Probabilidade de Melhora" icon={HeartPulse} tone="teal">
            <p className="rounded-2xl border border-teal-100 bg-teal-50/70 p-4 text-sm leading-relaxed text-teal-950 hc:border-yellow-400/40 hc:bg-zinc-800 hc:text-yellow-100">
              {detail.recovery}
            </p>
            <EvidenceFigure {...detail.recoveryFigure} />
          </SectionCard>
        </div>

        <SeverityAlert title={detail.alert.title} tone={detail.alert.tone}>
          {detail.alert.body}
        </SeverityAlert>
      </main>
    </div>
  );
}
