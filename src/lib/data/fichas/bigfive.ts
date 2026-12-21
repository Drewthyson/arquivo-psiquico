import type { BigFiveFactor, Ficha } from '../../types';

interface FactorEntry {
  factor: BigFiveFactor;
  title: string;
  tagline: string;
  summary: string;
  high: string;
  low: string;
  research: string;
  facets: string;
}

export const FACTOR_NAMES: Record<BigFiveFactor, string> = {
  O: 'Abertura',
  C: 'Conscienciosidade',
  E: 'Extroversão',
  A: 'Amabilidade',
  N: 'Neuroticismo',
};

export const FACTOR_POLES: Record<BigFiveFactor, [string, string]> = {
  O: ['Prático e convencional', 'Curioso e imaginativo'],
  C: ['Flexível e espontâneo', 'Organizado e disciplinado'],
  E: ['Reservado e calmo', 'Sociável e expansivo'],
  A: ['Direto e cético', 'Cooperativo e empático'],
  N: ['Estável e sereno', 'Sensível e reativo'],
};

const FACTORS: FactorEntry[] = [
  {
    factor: 'O',
    title: 'Abertura à Experiência',
    tagline: 'Curiosidade, imaginação e gosto por ideias',
    summary: 'Mede o interesse por novidade, arte, ideias abstratas e formas diferentes de ver o mundo.',
    high: 'Curiosidade ampla, imaginação ativa, prazer com arte e ideias complexas, tolerância a ambiguidade e gosto por mudar de perspectiva.',
    low: 'Preferência pelo conhecido, pelo concreto e pelo prático; abordagem convencional, foco no que já funciona e menos interesse por abstrações.',
    research: 'Abertura se associa a criatividade, interesse por educação e atitudes mais flexíveis. Não mede inteligência, embora tenha correlação moderada com algumas medidas cognitivas.',
    facets: 'Fantasia, estética, sentimentos, ações, ideias e valores (NEO-PI-R).',
  },
  {
    factor: 'C',
    title: 'Conscienciosidade',
    tagline: 'Organização, disciplina e confiabilidade',
    summary: 'Mede a tendência a planejar, cumprir obrigações e controlar impulsos em favor de metas.',
    high: 'Planejamento, persistência, pontualidade, cuidado com detalhes e autocontrole. Em excesso pode virar rigidez ou perfeccionismo.',
    low: 'Flexibilidade, espontaneidade e foco no presente; mais dificuldade com rotina, prazos e organização.',
    research: 'É o traço que melhor prevê desempenho acadêmico e profissional entre os cinco (Barrick & Mount, 1991; Poropat, 2009), além de hábitos de saúde e longevidade.',
    facets: 'Competência, ordem, senso de dever, esforço por realização, autodisciplina e deliberação (NEO-PI-R).',
  },
  {
    factor: 'E',
    title: 'Extroversão',
    tagline: 'Energia social e busca de estímulo',
    summary: 'Mede o quanto a pessoa busca interação, estímulo, assertividade e emoções positivas.',
    high: 'Sociabilidade, energia, assertividade, gosto por estímulo e expressão de entusiasmo.',
    low: 'Reserva, preferência por ambientes calmos e por poucos vínculos, ritmo mais pausado. Introversão não é timidez nem ansiedade social.',
    research: 'Extroversão se associa a mais emoções positivas e a maior atividade social. A introversão não está ligada a menor competência nem a menor bem-estar quando o ambiente respeita o ritmo da pessoa.',
    facets: 'Acolhimento, gregarismo, assertividade, atividade, busca de sensações e emoções positivas (NEO-PI-R).',
  },
  {
    factor: 'A',
    title: 'Amabilidade',
    tagline: 'Cooperação, empatia e confiança',
    summary: 'Mede a tendência a cooperar, confiar e se importar com o bem-estar dos outros.',
    high: 'Empatia, cooperação, gentileza, confiança e disposição para ceder em conflitos.',
    low: 'Franqueza, ceticismo, competitividade e disposição para confrontar; menos preocupação em agradar.',
    research: 'Amabilidade se relaciona com a qualidade das relações e com comportamentos de ajuda. Níveis baixos não significam maldade: podem favorecer negociação e defesa de interesses.',
    facets: 'Confiança, franqueza, altruísmo, complacência, modéstia e sensibilidade (NEO-PI-R).',
  },
  {
    factor: 'N',
    title: 'Neuroticismo',
    tagline: 'Sensibilidade a emoções negativas',
    summary: 'Mede a tendência a sentir ansiedade, tristeza, irritação e oscilações de humor. O polo oposto é a estabilidade emocional.',
    high: 'Reações emocionais mais intensas a estresse, preocupação frequente, maior sensibilidade a críticas e oscilações de humor.',
    low: 'Calma, estabilidade e recuperação rápida depois de situações difíceis.',
    research: 'Neuroticismo alto é um fator de risco conhecido para ansiedade e depressão (Kotov et al., 2010). Não é diagnóstico: é uma tendência, e pode diminuir ao longo da vida e com intervenções.',
    facets: 'Ansiedade, raiva/hostilidade, depressão, autoconsciência, impulsividade e vulnerabilidade (NEO-PI-R).',
  },
];

export const BIGFIVE_FICHAS: Ficha[] = FACTORS.map((f) => ({
  slug: `bigfive-${f.factor.toLowerCase()}`,
  system: 'bigfive',
  code: f.factor,
  title: f.title,
  tagline: f.tagline,
  summary: f.summary,
  facts: [
    { label: 'Polo baixo', value: FACTOR_POLES[f.factor][0] },
    { label: 'Polo alto', value: FACTOR_POLES[f.factor][1] },
    { label: 'Medido aqui por', value: '10 itens do IPIP-50 (Goldberg, 1992)' },
  ],
  sections: [
    { heading: 'Pontuação alta', paragraphs: [f.high] },
    { heading: 'Pontuação baixa', paragraphs: [f.low] },
    { heading: 'O que a pesquisa diz', paragraphs: [f.research] },
    {
      heading: 'Facetas',
      paragraphs: [
        `${f.facets} O teste deste site mede o fator geral; as facetas não são calculadas separadamente.`,
      ],
    },
    {
      heading: 'Como ler sua pontuação',
      paragraphs: [
        'Os cinco fatores são dimensões contínuas, não tipos: não existe “ser” ou “não ser” extrovertido, e sim estar mais perto de um polo. Traços são relativamente estáveis, mas mudam aos poucos ao longo da vida — em média, Conscienciosidade e Amabilidade aumentam e Neuroticismo diminui com a idade (Roberts et al., 2006).',
      ],
    },
  ],
  related: FACTORS.filter((x) => x.factor !== f.factor).map((x) => `bigfive-${x.factor.toLowerCase()}`),
}));
