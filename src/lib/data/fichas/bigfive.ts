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
    research: 'Abertura se associa a criatividade artística e científica (Feist, 1998) e a atitudes menos autoritárias e menos preconceituosas (Sibley & Duckitt, 2008). Não mede inteligência, mas tem correlação moderada com algumas medidas cognitivas, sobretudo de conhecimento acumulado (Ackerman & Heggestad, 1997).',
    facets: 'Fantasia, estética, sentimentos, ações, ideias e valores.',
  },
  {
    factor: 'C',
    title: 'Conscienciosidade',
    tagline: 'Organização, disciplina e confiabilidade',
    summary: 'Mede a tendência a planejar, cumprir obrigações e controlar impulsos em favor de metas.',
    high: 'Planejamento, persistência, pontualidade, cuidado com detalhes e autocontrole. Em excesso pode virar rigidez ou perfeccionismo.',
    low: 'Flexibilidade, espontaneidade e foco no presente; mais dificuldade com rotina, prazos e organização.',
    research: 'É o traço do Big Five que prevê desempenho no trabalho de forma mais consistente, em todo tipo de ocupação (Barrick & Mount, 1991), e o que mais prevê notas entre os cinco (Poropat, 2009). Também se associa a hábitos de saúde (Bogg & Roberts, 2004) e a uma vida mais longa (Kern & Friedman, 2008).',
    facets: 'Competência, ordem, senso de dever, esforço por realização, autodisciplina e deliberação.',
  },
  {
    factor: 'E',
    title: 'Extroversão',
    tagline: 'Energia social e busca de estímulo',
    summary: 'Mede o quanto a pessoa busca interação, estímulo, assertividade e emoções positivas.',
    high: 'Sociabilidade, energia, assertividade, gosto por estímulo e expressão de entusiasmo.',
    low: 'Reserva, preferência por ambientes calmos e por poucos vínculos, ritmo mais pausado. Introversão não é timidez nem ansiedade social.',
    research: 'Extroversão se associa de forma consistente a mais emoções positivas e a maior bem-estar subjetivo (Steel et al., 2008). A relação é moderada: há muitos introvertidos com bem-estar alto. No trabalho, a Extroversão prevê desempenho sobretudo em vendas e em cargos de gestão (Barrick & Mount, 1991).',
    facets: 'Acolhimento, gregarismo, assertividade, atividade, busca de sensações e emoções positivas.',
  },
  {
    factor: 'A',
    title: 'Amabilidade',
    tagline: 'Cooperação, empatia e confiança',
    summary: 'Mede a tendência a cooperar, confiar e se importar com o bem-estar dos outros.',
    high: 'Empatia, cooperação, gentileza, confiança e disposição para ceder em conflitos.',
    low: 'Franqueza, ceticismo, competitividade e disposição para confrontar; menos preocupação em agradar.',
    research: 'Amabilidade se relaciona com empatia e com comportamentos de ajuda (Graziano et al., 2007). Em média, pessoas com Amabilidade mais baixa ganham um pouco mais (Judge et al., 2012): níveis baixos não significam maldade, e sim mais franqueza, ceticismo e disposição para defender os próprios interesses.',
    facets: 'Confiança, franqueza, altruísmo, complacência, modéstia e sensibilidade.',
  },
  {
    factor: 'N',
    title: 'Neuroticismo',
    tagline: 'Sensibilidade a emoções negativas',
    summary: 'Mede a tendência a sentir ansiedade, tristeza, irritação e oscilações de humor. O polo oposto é a estabilidade emocional.',
    high: 'Reações emocionais mais intensas a estresse, preocupação frequente, maior sensibilidade a críticas e oscilações de humor.',
    low: 'Calma, estabilidade e recuperação rápida depois de situações difíceis.',
    research: 'Neuroticismo alto é um fator de risco consistente para ansiedade, depressão e uso de substâncias (Kotov et al., 2010). Não é diagnóstico: é uma tendência que, em média, diminui com a idade (Roberts et al., 2006) e muda com intervenções como a psicoterapia (Roberts et al., 2017).',
    facets: 'Ansiedade, raiva/hostilidade, depressão, autoconsciência, impulsividade e vulnerabilidade.',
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
        `${f.facets} São as seis facetas do NEO-PI-R (Costa & McCrae, 1992). O teste deste site mede o fator geral; as facetas não são calculadas separadamente.`,
      ],
    },
    {
      heading: 'Como ler sua pontuação',
      paragraphs: [
        'Os cinco fatores são dimensões contínuas, não tipos: não existe “ser” ou “não ser” extrovertido, e sim estar mais perto de um polo. A posição de cada pessoa neles fica mais firme com a idade. As revisões não concordam sobre até quando: uma viu isso continuar até perto dos 50 anos (Roberts & DelVecchio, 2000), e outra, mais recente, viu pouco aumento depois dos 25 (Bleidorn et al., 2022). Mesmo firmes, os traços mudam aos poucos — em média, Conscienciosidade e Amabilidade aumentam e Neuroticismo diminui ao longo da vida adulta (Roberts et al., 2006). Cerca de 40% das diferenças entre pessoas estão associadas a fatores genéticos (Vukasović & Bratko, 2015).',
      ],
    },
  ],
  related: FACTORS.filter((x) => x.factor !== f.factor).map((x) => `bigfive-${x.factor.toLowerCase()}`),
}));
