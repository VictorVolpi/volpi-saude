import type { Tone } from '../../data/diseaseDetails';

/** Cores de seção (ícone). `hc:` = alto contraste (amarelo sobre preto). */
export type SectionTone = 'red' | 'emerald' | 'amber' | 'blue' | 'teal';

export const sectionToneChip: Record<SectionTone, string> = {
  red: 'bg-red-500/10 text-red-600 hc:bg-yellow-400 hc:text-black',
  emerald: 'bg-emerald-500/10 text-emerald-600 hc:bg-yellow-400 hc:text-black',
  amber: 'bg-amber-500/10 text-amber-600 hc:bg-yellow-400 hc:text-black',
  blue: 'bg-blue-500/10 text-blue-600 hc:bg-yellow-400 hc:text-black',
  teal: 'bg-teal-500/10 text-teal-600 hc:bg-yellow-400 hc:text-black',
};

/** Estilos do aviso (SeverityAlert). */
export const alertToneStyles: Record<Tone, { box: string; icon: string }> = {
  warning: {
    box: 'border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50/60 text-amber-950',
    icon: 'bg-amber-500 text-white',
  },
  danger: {
    box: 'border-red-300 bg-gradient-to-r from-red-50 to-rose-50/60 text-red-950',
    icon: 'bg-red-600 text-white',
  },
  info: {
    box: 'border-blue-200 bg-gradient-to-r from-blue-50 to-sky-50/60 text-blue-950',
    icon: 'bg-blue-600 text-white',
  },
  success: {
    box: 'border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50/60 text-emerald-950',
    icon: 'bg-emerald-600 text-white',
  },
};

/** Selo do nível de gravidade (ex.: "Nível II (Crítico)"). */
export const levelBadgeStyles: Record<Tone, string> = {
  success: 'border-emerald-300 bg-emerald-500/10 text-emerald-700',
  warning: 'border-amber-300 bg-amber-500/10 text-amber-700',
  danger: 'border-red-300 bg-red-500/10 text-red-700',
  info: 'border-blue-300 bg-blue-500/10 text-blue-700',
};

/** Barra lateral do painel de gravidade. */
export const severityBarStyles: Record<Tone, string> = {
  success: 'border-emerald-500',
  warning: 'border-amber-500',
  danger: 'border-red-500',
  info: 'border-blue-500',
};

/** Acento por categoria de doença (chips sobre fundo claro e escuro). */
export const categoryAccent: Record<string, { bar: string; onLight: string; onDark: string }> = {
  Arbovirose: {
    bar: 'border-l-blue-500',
    onLight: 'bg-blue-50 text-blue-700 border-blue-200',
    onDark: 'bg-blue-500/25 text-blue-100 border-blue-300/40',
  },
  'Febre Amarela': {
    bar: 'border-l-amber-500',
    onLight: 'bg-amber-50 text-amber-800 border-amber-200',
    onDark: 'bg-amber-500/25 text-amber-100 border-amber-300/40',
  },
  'Infecção Respiratória': {
    bar: 'border-l-rose-500',
    onLight: 'bg-rose-50 text-rose-700 border-rose-200',
    onDark: 'bg-rose-500/25 text-rose-100 border-rose-300/40',
  },
};

export const defaultCategoryAccent = categoryAccent.Arbovirose;
