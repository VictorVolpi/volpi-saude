// Conteúdo das doenças (fonte única): páginas de detalhe, guia da aba Sobre, comparativos e vacinas.
// Nome, categoria e imagem de capa vêm de ./diseases.ts. Os textos aqui foram migrados
// sem alteração das antigas páginas Detalhes*.tsx; revise-os com fontes oficiais
// (Ministério da Saúde / Anvisa) antes de publicar, pois dados e vacinas mudam.

export type Tone = 'success' | 'warning' | 'danger' | 'info';

export interface DetailFigure {
  src: string;
  alt: string;
}

export interface SeverityLevel {
  title: string;
  desc: string;
  /** Rótulo opcional de nível (ex.: "Nível II (Crítico)"). */
  level?: string;
  /** Cor de apoio do nível, quando o conteúdo original indicava uma. */
  tone?: Tone;
}

export interface DetailAlert {
  title: string;
  body: string;
  tone: Tone;
}

export interface SerotypeInfo {
  name: string;
  /** Classe Tailwind de cor do marcador (ex.: bg-blue-500). */
  color: string;
}

/** Conteúdo educativo da aba "Dengue" (Sobre): transmissão, agentes e prevenção. */
export interface DiseaseGuide {
  transmission: string;
  description: string;
  serotypes: SerotypeInfo[];
  preventionTips: string[];
  alertNotice: string;
}

export interface DiseaseDetail {
  /** Mesmo id de diseases.ts */
  id: string;
  vector: string;
  heroAlt: string;
  symptoms: string[];
  symptomsFigure: DetailFigure;
  mitigation: string[];
  mitigationFigure: DetailFigure;
  severity: SeverityLevel[];
  severityFigure: DetailFigure;
  vaccine: { available: boolean; label: string; details: string };
  /** Ausente quando não há infográfico atualizado. */
  vaccineFigure?: DetailFigure;
  recovery: string;
  recoveryFigure: DetailFigure;
  alert: DetailAlert;
  guide: DiseaseGuide;
}

export const diseaseDetails: DiseaseDetail[] = [
  {
    id: "dengue",
    vector: "Aedes aegypti",
    heroAlt: "Mosquito Aedes aegypti vetor transmissor do vírus da Dengue",
    symptoms: [
      "Febre alta súbita (39°C a 40°C) de início repentino",
      "Dor retro-orbitária (atrás dos olhos) e forte dor de cabeça (cefaleia)",
      "Dores corporais intensas, dores articulares e prostração",
      "Manchas vermelhas pelo corpo (exantema) com ou sem coceira",
      "Sinais de alarme: dor abdominal intensa e contínua, vômitos persistentes e sangramentos de mucosas"
    ],
    symptomsFigure: {
      src: "/detalhes/Dengue/Sintomas_Dengue.webp",
      alt: "Ilustração dos principais sintomas da Dengue"
    },
    mitigation: [
      "Eliminação total de recipientes com água parada (pratos de vasos, garrafas, pneus e calhas)",
      "Manter caixas d’água e reservatórios perfeitamente vedados",
      "Uso diário de repelentes recomendados pela Anvisa nas áreas expostas do corpo",
      "Aplicação de telas de proteção em janelas e portas"
    ],
    mitigationFigure: {
      src: "/detalhes/Dengue/Mitigacao_Dengue.webp",
      alt: "Cuidados e eliminação de focos de água para prevenção"
    },
    severity: [
      {
        title: "Sem Sinais de Alarme",
        desc: "Quadro febril clássico com dores no corpo, dor de cabeça e exantema. Requer hidratação oral abundante e repouso."
      },
      {
        title: "Com Sinais de Alarme",
        desc: "Presença de dor abdominal intensa, vômitos contínuos, acúmulo de líquidos e queda rápida de plaquetas. Requer observação médica imediata."
      },
      {
        title: "Dengue Grave (Choque)",
        desc: "Extravasamento grave de plasma levando ao choque circulatório, sangramentos severos e disfunção de órgãos. Exige internação em UTI."
      }
    ],
    severityFigure: {
      src: "/detalhes/Dengue/Graus_Dengue.webp",
      alt: "Evolução e graus clínicos da Dengue"
    },
    vaccine: {
      available: true,
      label: "Disponível no SUS e Rede Privada",
      details: "Sim. A Qdenga é oferecida pelo SUS para 10 a 14 anos e na rede privada para 4 a 60 anos. A Butantan-DV, registrada para 12 a 59 anos, está com a aplicação suspensa temporariamente desde junho de 2026. A Dengvaxia teve o registro cancelado em setembro de 2026."
    },
    recovery: "Próxima de 99% quando o diagnóstico é precoce e há hidratação rápida e adequada (oral ou intravenosa).",
    recoveryFigure: {
      src: "/detalhes/Dengue/Melhora_Dengue.webp",
      alt: "Acompanhamento e probabilidade de recuperação do paciente"
    },
    alert: {
      title: "Atenção aos Sinais de Alarme",
      body: "Se apresentar dor abdominal intensa, vômitos frequentes ou tonturas, procure imediatamente a unidade de saúde mais próxima (UBS ou UPA) para hidratação venosa.",
      tone: "warning"
    },
    guide: {
      transmission: "Picada da fêmea do mosquito Aedes aegypti infectado, principalmente durante o dia.",
      description: "Doença febril aguda autolimitada. Pode evoluir para formas graves com sangramentos e extravasamento plasmático se não identificada precocemente.",
      serotypes: [
        {
          name: "DEN-1",
          color: "bg-blue-500"
        },
        {
          name: "DEN-2",
          color: "bg-indigo-500"
        },
        {
          name: "DEN-3",
          color: "bg-amber-500"
        },
        {
          name: "DEN-4",
          color: "bg-rose-500"
        }
      ],
      preventionTips: [
        "Eliminar recipientes com água parada semanalmente",
        "Manter caixas d’água, tonéis e reservatórios bem vedados",
        "Limpar calhas, lajes e vasilhas de animais domésticos",
        "Aplicar repelente e utilizar telas de proteção em janelas"
      ],
      alertNotice: "Febre alta repentina, dores atrás dos olhos e dores articulares graves exigem hidratação oral imediata e avaliação na UBS."
    }
  },
  {
    id: "zika-virus",
    vector: "Aedes aegypti",
    heroAlt: "Mosquito Aedes aegypti vetor transmissor do Zika Vírus",
    symptoms: [
      "Manchas vermelhas na pele (exantema) com coceira intensa",
      "Febre baixa ou frequentemente ausente",
      "Conjuntivite não purulenta (olhos vermelhos sem secreção)",
      "Dores articulares e musculares leves a moderadas"
    ],
    symptomsFigure: {
      src: "/detalhes/Zika/Sintomas_Zika.webp",
      alt: "Ilustração dos principais sintomas do Zika Vírus"
    },
    mitigation: [
      "Eliminação constante de criadouros do mosquito Aedes aegypti",
      "Uso diário de repelentes adequados (com recomendação especial para gestantes)",
      "Instalação de telas em janelas e portas para proteção domiciliar"
    ],
    mitigationFigure: {
      src: "/detalhes/Zika/Mitigacao_Zika.webp",
      alt: "Ações de mitigação e controle do vetor para prevenção do Zika"
    },
    severity: [
      {
        title: "Leve / Comum",
        desc: "Quadro exantemático leve e autolimitado com duração aproximada de 3 a 7 dias.",
        level: "Nível I",
        tone: "success"
      },
      {
        title: "Complicação Neurológica",
        desc: "Desenvolvimento posterior de alterações neurológicas, como a Síndrome de Guillain-Barré.",
        level: "Nível II",
        tone: "warning"
      },
      {
        title: "Síndrome da Zika Congênita",
        desc: "Transmissão vertical da gestante para o feto, resultando em microcefalia e alterações graves no sistema nervoso central.",
        level: "Nível III (Crítico)",
        tone: "danger"
      }
    ],
    severityFigure: {
      src: "/detalhes/Zika/Graus_Zika.webp",
      alt: "Evolução e formas clínicas do Zika Vírus"
    },
    vaccine: {
      available: false,
      label: "Não disponível comercialmente nem pelo SUS",
      details: "Atualmente não existe vacina comercialmente aprovada contra o Zika Vírus. A prevenção depende do combate ao vetor."
    },
    vaccineFigure: {
      src: "/detalhes/Zika/Vacina_Zika.webp",
      alt: "Pesquisas e desenvolvimento de vacinas para Zika"
    },
    recovery: "Muito elevada para adultos e crianças. O maior risco à saúde reside nas complicações fetais severas durante a gestação.",
    recoveryFigure: {
      src: "/detalhes/Zika/Melhora_Zika.webp",
      alt: "Acompanhamento e probabilidade de recuperação do paciente"
    },
    alert: {
      title: "Alerta Especial para Gestantes",
      body: "Gestantes devem reforçar o uso de repelentes e o uso de roupas de proteção contra o Aedes aegypti, prevenindo infecções durante o pré-natal e reduzindo riscos de alterações congênitas no bebê.",
      tone: "warning"
    },
    guide: {
      transmission: "Picada do Aedes aegypti, transmissão vertical (mãe para o feto na gestação) e via sexual.",
      description: "Caracterizada por exantema (manchas vermelhas na pele) com coceira intensa. Representa risco crítico na gestação devido à Síndrome da Zika Congênita.",
      serotypes: [
        {
          name: "ZIKV (Linhagem Asiática)",
          color: "bg-teal-500"
        },
        {
          name: "ZIKV (Linhagem Africana)",
          color: "bg-emerald-500"
        }
      ],
      preventionTips: [
        "Uso rigoroso de repelentes indicados para gestantes",
        "Uso de preservativos durante a gestação em áreas endêmicas",
        "Instalação de mosquiteiros e barreiras físicas nas residências",
        "Combate sistemático aos focos de Aedes aegypti"
      ],
      alertNotice: "Atenção especial para gestantes: realizar acompanhamento pré-natal rigoroso e consultar o médico ao primeiro sinal de manchas na pele."
    }
  },
  {
    id: "chikungunya",
    vector: "Aedes aegypti e Aedes albopictus",
    heroAlt: "Mosquito Aedes aegypti e Aedes albopictus em uma superfície da pele, vetores da doença Chikungunya",
    symptoms: [
      "Febre alta súbita de início rápido",
      "Dores articulares intensas e incapacitantes (principalmente mãos, pés e tornozelos)",
      "Inchaço acentuado nas articulações afetadas",
      "Manchas vermelhas na pele e fadiga extrema"
    ],
    symptomsFigure: {
      src: "/detalhes/Chikungunya/Sintomas_Chikungunya.webp",
      alt: "Ilustração dos principais sintomas da Chikungunya"
    },
    mitigation: [
      "Eliminação constante de focos de água parada para impedir criadouros",
      "Uso diário de repelentes aprovados e roupas compridas de proteção",
      "Instalação de telas protetoras em portas e janelas"
    ],
    mitigationFigure: {
      src: "/detalhes/Chikungunya/Mitigacao_Chikungunya.webp",
      alt: "Ações de mitigação e prevenção da Chikungunya"
    },
    severity: [
      {
        title: "Fase Aguda (até 14 dias)",
        desc: "Febre alta e dores articulares intensas."
      },
      {
        title: "Fase Subaguda (até 3 meses)",
        desc: "Persistência ou retorno das dores articulares."
      },
      {
        title: "Fase Crônica (além de 3 meses)",
        desc: "Dores e limitações motoras prolongadas por meses ou anos."
      }
    ],
    severityFigure: {
      src: "/detalhes/Chikungunya/Graus_Chikungunya.webp",
      alt: "Fases e evolução clínica da Chikungunya"
    },
    vaccine: {
      available: true,
      label: "Estratégia-piloto em municípios selecionados",
      details: "A vacina Ixchiq começou a ser aplicada no SUS em 2026, em estratégia-piloto em municípios selecionados, para adultos de 18 a 59 anos. Há contraindicações: confirme com um profissional de saúde."
    },
    vaccineFigure: {
      src: "/detalhes/Chikungunya/Vacina_Chikungunya.webp",
      alt: "Vacinação contra a Chikungunya"
    },
    recovery: "Alta em relação ao risco de vida (baixa mortalidade), porém com risco elevado de sequelas de dores articulares crônicas.",
    recoveryFigure: {
      src: "/detalhes/Chikungunya/Melhora_Chikungunya.webp",
      alt: "Acompanhamento e probabilidade de recuperação do paciente"
    },
    alert: {
      title: "Quando procurar atendimento",
      body: "Em caso de dores articulares intensas e limitação de movimentos, evite automedicação e busque atendimento médico para manejo da dor.",
      tone: "warning"
    },
    guide: {
      transmission: "Picada dos mosquitos Aedes aegypti e Aedes albopictus infectados.",
      description: "Causa dores articulares intensas e debilitantes que podem persistir por meses ou anos (fase crônica).",
      serotypes: [
        {
          name: "CHIKV (ECSA)",
          color: "bg-purple-500"
        },
        {
          name: "CHIKV (Asiático)",
          color: "bg-violet-500"
        }
      ],
      preventionTips: [
        "Eliminar focos de água parada em áreas urbanas e rurais",
        "Usar roupas compridas e claras para dificultar picadas",
        "Uso diário de repelente aprovado pela Anvisa",
        "Proteger ambientes com telas e difusores de ambiente"
      ],
      alertNotice: "Em caso de dores articulares intensas e limitação de movimentos, evite automedicação e busque atendimento médico para manejo da dor."
    }
  },
  {
    id: "febre-amarela-urbana",
    vector: "Aedes aegypti",
    heroAlt: "Mosquito Aedes aegypti vetor transmissor da Febre Amarela Urbana",
    symptoms: [
      "Febre alta e calafrios súbitos de início rápido",
      "Dores de cabeça intensas e dores musculares generalizadas",
      "Icterícia (pele e olhos amarelados) em estágios moderados e avançados",
      "Sangramentos corporais (gengivas, nariz, vômitos escuros) e disfunção hepática"
    ],
    symptomsFigure: {
      src: "/detalhes/Febre_Amarela_Urbana/Sintomas_Urbana.webp",
      alt: "Ilustração dos principais sintomas da Febre Amarela Urbana"
    },
    mitigation: [
      "Vacinação preventiva e de rotina da população urbana",
      "Combate rigoroso e diário aos focos e criadouros do Aedes aegypti",
      "Uso diário de telas protetoras, repelentes aprovados e inseticidas"
    ],
    mitigationFigure: {
      src: "/detalhes/Febre_Amarela_Urbana/Mitigacao_Urbana.webp",
      alt: "Ações de mitigação e prevenção em ambientes urbanos"
    },
    severity: [
      {
        title: "Leve / Moderada",
        desc: "Febre súbita, náuseas, dores de cabeça e calafrios durante 3 a 4 dias.",
        level: "Nível I",
        tone: "success"
      },
      {
        title: "Grave / Fase Tóxica",
        desc: "Fase sistêmica grave com retorno da febre, icterícia acentuada, manifestações hemorrágicas e falência multiorgânica.",
        level: "Nível II (Crítico)",
        tone: "danger"
      }
    ],
    severityFigure: {
      src: "/detalhes/Febre_Amarela_Urbana/Graus_Urbana.webp",
      alt: "Graus e evolução clínica da Febre Amarela Urbana"
    },
    vaccine: {
      available: true,
      label: "Disponível Gratuitamente no SUS",
      details: "Vacina de dose única altamente eficaz, segura e disponível gratuitamente pelo SUS no PNI."
    },
    vaccineFigure: {
      src: "/detalhes/Febre_Amarela_Urbana/Vacina_Urbana.webp",
      alt: "Vacina da Febre Amarela disponível no SUS"
    },
    recovery: "Excelente para pessoas devidamente imunizadas. Casos graves em indivíduos não vacinados apresentam alto risco de mortalidade (entre 20% a 50%).",
    recoveryFigure: {
      src: "/detalhes/Febre_Amarela_Urbana/Melhora_Urbana.webp",
      alt: "Acompanhamento e probabilidade de recuperação do paciente"
    },
    alert: {
      title: "Aviso Importante de Vigilância Epidemiológica",
      body: "O combate contínuo aos criadouros do mosquito Aedes aegypti e a vacinação preventiva da população são pilares indispensáveis para conter e evitar a reurbanização da Febre Amarela.",
      tone: "warning"
    },
    guide: {
      transmission: "Picada do Aedes aegypti em ciclo urbano de transmissão (sem registros urbanos no Brasil desde 1942).",
      description: "Infeção viral grave com alto potencial epidêmico. A vacinação preventiva é a principal ferramenta de proteção individual e coletiva.",
      serotypes: [
        {
          name: "YFV (Genótipo I - Sul-Americano)",
          color: "bg-amber-500"
        }
      ],
      preventionTips: [
        "Vacinação preventiva dose única (disponível no PNI/SUS)",
        "Manter o combate constante ao vetor urbano Aedes aegypti",
        "Uso de repelentes e roupas protetoras em áreas de risco"
      ],
      alertNotice: "A vacina contra a Febre Amarela está disponível gratuitamente em todas as Unidades Básicas de Saúde (UBS) do SUS."
    }
  },
  {
    id: "febre-amarela-silvestre",
    vector: "Haemagogus e Sabethes",
    heroAlt: "Mosquito vetor Haemagogus/Sabethes em ambiente silvestre",
    symptoms: [
      "Febre alta de início súbito e calafrios intensos",
      "Dores musculares intensas (principalmente nas costas e pernas)",
      "Náusea, vômitos e perda de apetite",
      "Evolução para icterícia (pele e olhos amarelados) e vômito escuro com sangue em casos severos"
    ],
    symptomsFigure: {
      src: "/detalhes/Febre_Amarela_Silvestre/Sintomas_Silvestre.webp",
      alt: "Ilustração dos principais sintomas da Febre Amarela Silvestre"
    },
    mitigation: [
      "Vacinação para moradores e viajantes de áreas rurais ou silvestres",
      "Uso diário de repelentes e roupas compridas de proteção na mata",
      "Evitar áreas de mata sem imunização prévia de pelo menos 10 dias"
    ],
    mitigationFigure: {
      src: "/detalhes/Febre_Amarela_Silvestre/Mitigacao_Silvestre.webp",
      alt: "Cuidados e proteção individual em áreas silvestres"
    },
    severity: [
      {
        title: "Leve a Moderada",
        desc: "Febre súbita, dores corporais, cefaleia e calafrios por 3 a 4 dias, seguidos de melhora gradual."
      },
      {
        title: "Grave / Fase Tóxica",
        desc: "Remissão temporária seguida de retorno da febre, icterícia acentuada, insuficiência hepático-renal e hemorragias."
      }
    ],
    severityFigure: {
      src: "/detalhes/Febre_Amarela_Silvestre/Graus_Silvestre.webp",
      alt: "Graus e evolução clínica da Febre Amarela Silvestre"
    },
    vaccine: {
      available: true,
      label: "Disponível no SUS",
      details: "Sim! A mesma vacina contra Febre Amarela (dose única), altamente eficaz e disponível pelo SUS."
    },
    vaccineFigure: {
      src: "/detalhes/Febre_Amarela_Silvestre/Vacina_Silvestre.webp",
      alt: "Vacinação contra Febre Amarela"
    },
    recovery: "Alta para formas leves e moderadas. Nos casos que evoluem para a fase tóxica grave, a taxa de mortalidade pode alcançar até 50%.",
    recoveryFigure: {
      src: "/detalhes/Febre_Amarela_Silvestre/Melhora_Silvestre.webp",
      alt: "Acompanhamento e probabilidade de recuperação do paciente"
    },
    alert: {
      title: "Atenção para quem viaja para áreas de mata",
      body: "A vacina contra a Febre Amarela deve ser tomada pelo menos 10 dias antes do deslocamento para garantir proteção contra os vetores silvestres.",
      tone: "warning"
    },
    guide: {
      transmission: "Picada de mosquitos silvestres dos gêneros Haemagogus e Sabethes em áreas de mata e floresta.",
      description: "O vírus circula entre primatas não humanos (macacos). Humanos não vacinados são infectados ao adentrarem regiões de mata.",
      serotypes: [
        {
          name: "YFV (Ciclo Silvestre Enzootico)",
          color: "bg-orange-600"
        }
      ],
      preventionTips: [
        "Tomar a vacina da Febre Amarela pelo menos 10 dias antes de viajar para áreas rurais ou de mata",
        "Usar repelente de alta eficácia ao realizar ecoturismo ou trabalhos rurais",
        "Não praticar maus-tratos a macacos (eles são sentinelas e não transmitem diretamente ao humano)"
      ],
      alertNotice: "Preserve os macacos silvestres: eles alertam sobre a presença do vírus na mata e ajudam na vigilância epidemiológica."
    }
  },
  {
    id: "covid-19",
    vector: "Gotículas respiratórias e aerossóis (Transmissão de Humano para Humano)",
    heroAlt: "Ilustração do coronavírus e vírus respiratório",
    symptoms: [
      "Tosse seca ou produtiva, febre e coriza nasal",
      "Perda repentina do paladar (ageusia) ou do olfato (anosmia)",
      "Dificuldade para respirar, falta de ar e dor no peito",
      "Fadiga muscular intensa, dores corporais e dores de cabeça"
    ],
    symptomsFigure: {
      src: "/detalhes/Covid/Sintomas_Covid.webp",
      alt: "Ilustração dos principais sintomas da Covid-19"
    },
    mitigation: [
      "Manter esquema vacinal completo e doses de reforço atualizadas",
      "Higienização frequente das mãos com água e sabão ou álcool em gel 70%",
      "Uso de máscaras de proteção (PFF2/N95) em ambientes fechados ou sem ventilação",
      "Manter ambientes bem ventilados e arejados"
    ],
    mitigationFigure: {
      src: "/detalhes/Covid/Mitigacao_Covid.webp",
      alt: "Ilustração de mitigação e prevenção da Covid-19"
    },
    severity: [
      {
        title: "Leve / Moderado",
        desc: "Sintomas gripais comuns, febre baixa a moderada, sem dor no peito ou comprometimento respiratório grave."
      },
      {
        title: "Grave (SRAG)",
        desc: "Síndrome Respiratória Aguda Grave com saturação de oxigênio abaixo de 95%, falta de ar e necessidade de hospitalização."
      },
      {
        title: "Crítico",
        desc: "Falência respiratória aguda, choque séptico, disfunção multiorgânica e necessidade de UTI com ventilação mecânica."
      }
    ],
    severityFigure: {
      src: "/detalhes/Covid/Graus_Covid.webp",
      alt: "Graus clínicos e evolução da Covid-19"
    },
    vaccine: {
      available: true,
      label: "Disponível Gratuitamente pelo SUS",
      details: "Vacinas altamente eficazes e seguras (mRNA, vetor viral e vírus inativado) disponíveis gratuitamente em todo o território nacional pelo SUS."
    },
    vaccineFigure: {
      src: "/detalhes/Covid/Vacina_Covid.webp",
      alt: "Imunização e aplicação da vacina da Covid-19"
    },
    recovery: "Muito elevada (superior a 98%) para a grande maioria das pessoas vacinadas e em quadros leves ou moderados. O risco de complicações e mortalidade é reduzido drasticamente com a imunização em dia.",
    recoveryFigure: {
      src: "/detalhes/Covid/Melhora_Covid.webp",
      alt: "Probabilidade de melhora e recuperação da doença"
    },
    alert: {
      title: "Aviso de Saúde Pública",
      body: "Em caso de sintomas respiratórios graves ou queda na saturação de oxigênio, procure imediatamente uma unidade de pronto atendimento (UPA) ou serviço de saúde mais próximo.",
      tone: "info"
    },
    guide: {
      transmission: "Transmissão interhumana por gotículas respiratórias, espirros, tosse ou contato com superfícies contaminadas.",
      description: "Infecção respiratória causada pelo coronavírus SARS-CoV-2. Pode variar de resfriado leve até Síndrome Respiratória Aguda Grave (SRAG).",
      serotypes: [
        {
          name: "Ômicron e Subvariantes",
          color: "bg-red-500"
        },
        {
          name: "Variantes de Preocupação (VOC)",
          color: "bg-rose-600"
        }
      ],
      preventionTips: [
        "Manter a vacinação atualizada com doses de reforço bivalentes",
        "Higienizar as mãos com água e sabão ou álcool em gel 70%",
        "Usar máscara em locais fechados ou ao apresentar sintomas gripais",
        "Manter ambientes bem ventilados e arejados"
      ],
      alertNotice: "Em caso de falta de ar, saturação baixa ou febre persistente, procure atendimento em UPA ou pronto-socorro."
    }
  }
];

const detailsById = new Map(diseaseDetails.map((d) => [d.id, d]));

export function getDiseaseDetail(id: string): DiseaseDetail | undefined {
  return detailsById.get(id);
}
