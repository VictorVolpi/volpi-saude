import { getDiseaseDetail, type Tone } from './diseaseDetails';

/**
 * Imunizantes catalogados (fonte única da tela Vacinas e dos atalhos da tela Sobre).
 *
 * Status de Dengue e Chikungunya verificados em dezembro de 2026.
 * Febre Amarela, Covid-19 e Chikungunya reaproveitam os textos de `diseaseDetails.ts`
 * (campos opcionais ficam ausentes quando o conteúdo não informa: nada foi inventado).
 * Revise com fontes oficiais (Ministério da Saúde / Anvisa) antes de publicar.
 */

export interface VaccineGroup {
  id: string;
  label: string;
  /** Doenças (ids de diseases.ts) cobertas pelo grupo. */
  diseaseIds: string[];
}

export const VACCINE_GROUPS: VaccineGroup[] = [
  { id: 'dengue', label: 'Dengue', diseaseIds: ['dengue'] },
  { id: 'febre-amarela', label: 'Febre Amarela', diseaseIds: ['febre-amarela-urbana', 'febre-amarela-silvestre'] },
  { id: 'covid-19', label: 'Covid-19', diseaseIds: ['covid-19'] },
  { id: 'chikungunya', label: 'Chikungunya', diseaseIds: ['chikungunya'] },
];

export type ImmunizerStatus = 'available' | 'rollout' | 'suspended' | 'discontinued';

export interface ImmunizerNotice {
  tone: Tone;
  title: string;
  text: string;
}

export interface Immunizer {
  id: string;
  groupId: string;
  name: string;
  lab?: string;
  description: string;
  ageRange?: string;
  doses?: string;
  status: ImmunizerStatus;
  statusLabel: string;
  notice?: ImmunizerNotice;
}

const detailText = (diseaseId: string) => getDiseaseDetail(diseaseId)?.vaccine.details ?? '';
const detailLabel = (diseaseId: string) => getDiseaseDetail(diseaseId)?.vaccine.label ?? 'Disponível';
const alertOf = (diseaseId: string) => getDiseaseDetail(diseaseId)?.alert;

const yellowFeverTravel = alertOf('febre-amarela-silvestre');

export const IMMUNIZERS: Immunizer[] = [
  {
    id: 'qdenga',
    groupId: 'dengue',
    name: 'QDenga (TAK-003)',
    lab: 'Takeda',
    description:
      'Vacina tetravalente recombinante aprovada para uso no Brasil. Recomendada para crianças e adolescentes no SUS, oferece proteção contra os quatro sorotipos do vírus da dengue.',
    ageRange: '4 a 60 anos (SUS: 10 a 14 anos)',
    doses: '2 doses (intervalo de 90 dias)',
    status: 'available',
    statusLabel: 'Disponível no SUS',
    notice: { tone: 'info', title: 'No SUS', text: 'A oferta pública segue a faixa de 10 a 14 anos.' },
  },
  {
    id: 'butantan-dv',
    groupId: 'dengue',
    name: 'Butantan-DV',
    lab: 'Instituto Butantan',
    description:
      'Vacina tetravalente brasileira de dose única, registrada pela Anvisa em 2025. A aplicação está suspensa temporariamente desde junho de 2026, por precaução, enquanto eventos adversos raros são investigados. Não há relação causal estabelecida.',
    ageRange: '12 a 59 anos (registro Anvisa)',
    doses: 'Dose única',
    status: 'suspended',
    statusLabel: 'Aplicação suspensa temporariamente',
    notice: {
      tone: 'warning',
      title: 'Se você já tomou esta vacina',
      text: 'Nos 21 dias após a dose, procure um serviço de saúde se tiver febre, dor abdominal intensa, vômitos persistentes, sangramento, tontura, sonolência excessiva ou desidratação.',
    },
  },
  {
    id: 'dengvaxia',
    groupId: 'dengue',
    name: 'Dengvaxia',
    lab: 'Sanofi Pasteur',
    description:
      'Teve o cancelamento do registro autorizado pela Anvisa em setembro de 2026 e não será mais comercializada pela Sanofi. Era indicada apenas para quem já havia tido dengue.',
    status: 'discontinued',
    statusLabel: 'Registro cancelado',
    notice: {
      tone: 'warning',
      title: 'Esquema incompleto?',
      text: 'Quem começou a tomar esta vacina deve conversar com um profissional de saúde sobre como prosseguir.',
    },
  },
  {
    id: 'febre-amarela',
    groupId: 'febre-amarela',
    name: 'Vacina contra a Febre Amarela',
    description: detailText('febre-amarela-urbana'),
    doses: 'Dose única',
    status: 'available',
    statusLabel: detailLabel('febre-amarela-urbana'),
    notice: yellowFeverTravel
      ? { tone: 'warning', title: yellowFeverTravel.title, text: yellowFeverTravel.body }
      : undefined,
  },
  {
    id: 'covid-19',
    groupId: 'covid-19',
    name: 'Vacinas contra a Covid-19',
    description: detailText('covid-19'),
    status: 'available',
    statusLabel: detailLabel('covid-19'),
  },
  {
    id: 'chikungunya',
    groupId: 'chikungunya',
    name: 'Vacina contra a Chikungunya (Ixchiq)',
    lab: 'Valneva / Instituto Butantan',
    description: detailText('chikungunya'),
    ageRange: '18 a 59 anos',
    doses: 'Dose única',
    status: 'rollout',
    statusLabel: detailLabel('chikungunya'),
    notice: {
      tone: 'warning',
      title: 'Contraindicações',
      text: 'Não indicada para gestantes, pessoas imunossuprimidas, com condição de saúde mal controlada ou com mais de uma doença crônica.',
    },
  },
];

export function isVaccineGroup(id: string | null | undefined): id is string {
  return !!id && VACCINE_GROUPS.some((g) => g.id === id);
}

export function vaccineGroupLabel(id: string): string | undefined {
  return VACCINE_GROUPS.find((g) => g.id === id)?.label;
}

/** Grupo de vacina de uma doença (ou undefined quando não há vacina catalogada, ex.: Zika). */
export function vaccineGroupForDisease(diseaseId: string): VaccineGroup | undefined {
  return VACCINE_GROUPS.find((g) => g.diseaseIds.includes(diseaseId));
}
