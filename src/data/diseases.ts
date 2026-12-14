export interface DiseaseCardInfo {
  id: string;
  name: string;
  category: string;
  vector: string;
  imageUrl: string;
  /** Termos extras usados apenas na busca da Home (sintomas, vacina, etc.). */
  keywords: string[];
}

export const diseasesData: DiseaseCardInfo[] = [
  {
    id: 'dengue',
    name: 'Dengue',
    category: 'Arbovirose',
    vector: 'Aedes aegypti',
    imageUrl: '/Home/Dengue.webp',
    keywords: ['sintomas', 'febre', 'dor no corpo', 'vacina', 'qdenga', 'sus'],
  },
  {
    id: 'zika-virus',
    name: 'Zika Vírus',
    category: 'Arbovirose',
    vector: 'Aedes aegypti',
    imageUrl: '/Home/Zika_Virus.webp',
    keywords: ['sintomas', 'microcefalia', 'gestante', 'gestação', 'manchas na pele'],
  },
  {
    id: 'chikungunya',
    name: 'Chikungunya',
    category: 'Arbovirose',
    vector: 'Aedes aegypti e Aedes albopictus',
    imageUrl: '/Home/Chikungunya.webp',
    keywords: ['sintomas', 'dor articular', 'articulações', 'febre'],
  },
  {
    id: 'febre-amarela-urbana',
    name: 'Febre Amarela (Urbana)',
    category: 'Febre Amarela',
    vector: 'Aedes aegypti',
    imageUrl: '/Home/Febre_Amarela_Urbana.webp',
    keywords: ['sintomas', 'febre', 'vacina', 'sus', 'icterícia'],
  },
  {
    id: 'febre-amarela-silvestre',
    name: 'Febre Amarela (Silvestre)',
    category: 'Febre Amarela',
    vector: 'Haemagogus e Sabethes',
    imageUrl: '/Home/Febre_Amarela_Silvestre.webp',
    keywords: ['sintomas', 'febre', 'vacina', 'sus', 'macacos', 'mata'],
  },
  {
    id: 'covid-19',
    name: 'Covid-19',
    category: 'Infecção Respiratória',
    vector: 'Gotículas respiratórias e aerossóis (Humano para Humano)',
    imageUrl: '/Home/Covid.webp',
    keywords: ['sintomas', 'vacina', 'sus', 'gripe', 'tosse', 'falta de ar', 'coronavírus'],
  },
];

/** Minúsculas e sem acentos, para busca tolerante ("febre amarela" = "Febre Amarela"). */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function matchesDiseaseSearch(disease: DiseaseCardInfo, term: string): boolean {
  const query = normalizeText(term);
  if (!query) return true;
  const haystack = [disease.name, disease.vector, disease.category, ...disease.keywords]
    .map(normalizeText)
    .join(' | ');
  return haystack.includes(query);
}
