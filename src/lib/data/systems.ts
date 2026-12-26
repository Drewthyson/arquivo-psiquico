// Metadados leves dos sistemas — seguros para importar em componentes do navegador
// (não puxam o conteúdo completo das fichas para o bundle).

import type { Basis, SystemId } from '../types';

export interface SystemInfo {
  id: SystemId;
  name: string;
  basis: Basis;
  description: string;
  /** De onde e de quando vem a teoria. */
  origin: string;
  /** Por que o sistema recebeu este selo — resumo das referências listadas em /fontes. */
  why: string;
}

/** Ordem de credibilidade, do mais ao menos sustentado por pesquisa independente. */
export const BASIS_ORDER: Basis[] = ['consolidada', 'parcial', 'limitada', 'sem-validacao', 'refutada'];

export const BASIS_INFO: Record<Basis, { grade: string; label: string; description: string }> = {
  consolidada: {
    grade: 'A',
    label: 'Evidência consolidada',
    description:
      'Décadas de pesquisa revisada por pares: a estrutura se repete em muitas línguas e culturas, e meta-análises mostram o que as pontuações preveem.',
  },
  parcial: {
    grade: 'B',
    label: 'Evidência parcial',
    description:
      'Teoria clássica, testada há mais de 50 anos. As escalas funcionam razoavelmente, mas pontos centrais da teoria não se confirmaram.',
  },
  limitada: {
    grade: 'C',
    label: 'Evidência limitada',
    description: 'Poucos estudos revisados por pares, com resultados mistos. Serve como mapa de reflexão, não como medida.',
  },
  'sem-validacao': {
    grade: 'D',
    label: 'Sem validação',
    description:
      'Literatura escrita quase só por fundadores e seguidores; não encontramos estudos independentes de confiabilidade ou validade.',
  },
  refutada: {
    grade: 'E',
    label: 'Testado e não confirmado',
    description: 'Testes controlados não encontraram o efeito prometido. Aparece aqui só como tradição cultural e simbólica.',
  },
};

/** Texto curto do selo, ex.: "A · Evidência consolidada". */
export function seloText(b: Basis): string {
  return `${BASIS_INFO[b].grade} · ${BASIS_INFO[b].label}`;
}

/** Sistemas em ordem de credibilidade (é a ordem do acervo e dos filtros). */
export const SYSTEMS: SystemInfo[] = [
  {
    id: 'bigfive',
    name: 'Big Five',
    basis: 'consolidada',
    description: 'Cinco grandes fatores, o modelo mais estudado da psicologia da personalidade.',
    origin:
      'Hipótese léxica (Allport e Odbert, 1936); cinco fatores encontrados a partir de 1961 e consolidados nos anos 1980–90.',
    why: 'A mesma estrutura de cinco fatores apareceu em estudos independentes desde os anos 1960 e se repetiu em dezenas de línguas e culturas, inclusive no português do Brasil. Meta-análises mostram que os traços preveem desempenho, saúde e bem-estar, e estudos longitudinais e genéticos descrevem como eles mudam e se mantêm.',
  },
  {
    id: 'mbti',
    name: 'MBTI',
    basis: 'parcial',
    description: '16 tipos a partir de quatro preferências (Jung, Myers e Briggs).',
    origin:
      'Tipos psicológicos de Jung (1921); questionário criado por Isabel Myers e Katharine Briggs a partir dos anos 1940 (manual de 1962).',
    why: 'É a teoria de tipos mais testada. As quatro escalas têm confiabilidade aceitável e se relacionam com quatro fatores do Big Five. Mas a ideia central — 16 tipos separados — não se confirmou: as preferências variam de forma contínua, e quem fica perto do meio de um eixo pode mudar de tipo ao refazer o teste.',
  },
  {
    id: 'eneagrama',
    name: 'Eneagrama',
    basis: 'limitada',
    description: 'Nove tipos de motivação e 27 subtipos.',
    origin: 'Oscar Ichazo e Claudio Naranjo, nos anos 1960–70; primeiros estudos empíricos nos anos 1980.',
    why: 'Há pesquisa revisada por pares desde os anos 1980, mas pouca e com resultados mistos. Uma revisão sistemática encontrou relações coerentes com o Big Five, porém as análises fatoriais raramente recuperam os nove tipos, e quase não há estudos sobre asas e movimentos entre tipos.',
  },
  {
    id: 'instintos',
    name: 'Instintos',
    basis: 'sem-validacao',
    description: 'Autopreservação, social e sexual (um a um).',
    origin: 'Oscar Ichazo; os 27 subtipos foram descritos por Claudio Naranjo.',
    why: 'É uma parte da teoria do Eneagrama com ainda menos base que os nove tipos: não encontramos estudos revisados por pares que testem os instintos ou os 27 subtipos.',
  },
  {
    id: 'socionics',
    name: 'Sociônica',
    basis: 'sem-validacao',
    description: '16 tipos e oito funções no Modelo A, em quatro quadras.',
    origin:
      'Aušra Augustinavičiūtė, na Lituânia, nos anos 1970, a partir da tipologia de Jung e do metabolismo da informação do psiquiatra polonês Antoni Kępiński.',
    why: 'Tem cerca de 50 anos, mas foi desenvolvida quase toda por fundadores e seguidores. Os poucos estudos que encontramos são de autores da própria área, como o de Kovalenko & Zvonareva (2021), que relaciona os tipos ao Big Five e do qual só lemos o resumo. Não encontramos estudos independentes de confiabilidade ou validade, nem testes controlados das previsões sobre relações entre tipos.',
  },
  {
    id: 'funcoes',
    name: 'Funções',
    basis: 'sem-validacao',
    description: 'As oito funções da Sociônica: o que cada uma percebe e onde fica em cada tipo.',
    origin:
      'Ideia de Jung (1921), redefinida por Aušra Augustinavičiūtė nos anos 1970 como oito elementos do metabolismo da informação.',
    why: 'São as funções que o teste de Sociônica mede, e por isso levam o mesmo selo. A ideia vem da obra clássica de Jung, mas as definições usadas aqui foram escritas por fundadores e seguidores da Sociônica. Não encontramos estudos independentes que mostrem oito funções separadas.',
  },
  {
    id: 'ap',
    name: 'Psicosofia',
    basis: 'sem-validacao',
    description: 'A ordem que Vontade, Lógica, Emoção e Física têm para cada pessoa.',
    origin: 'Alexander Afanasyev, inspirado na Sociônica; primeira edição do livro em 1993, segundo fontes da comunidade.',
    why: 'É o sistema mais recente do site e o que tem menos pesquisa. Encontramos um estudo, de 2026, com 252 pessoas. Ele só trata da Lógica, uma das quatro áreas, e usa um questionário do próprio centro de pesquisa da autora. Não achamos nenhum que teste a ordem das áreas ou os 24 tipos.',
  },
  {
    id: 'signos',
    name: 'Signos',
    basis: 'refutada',
    description: 'Os 12 signos solares como tradição simbólica.',
    origin: 'Astrologia babilônica e greco-romana, com mais de dois mil anos.',
    why: 'É o sistema mais antigo do site, mas idade não é evidência: testes controlados — como o experimento duplo-cego publicado na Nature em 1985 — não encontraram relação entre astrologia e personalidade.',
  },
];

export const SYSTEM_BY_ID = Object.fromEntries(SYSTEMS.map((s) => [s.id, s])) as Record<SystemId, SystemInfo>;

/** Dados enxutos para os cartões do acervo (vão para o navegador). */
export interface CardData {
  slug: string;
  system: SystemId;
  basis: Basis;
  code: string;
  title: string;
  tagline: string;
  summary: string;
}

/** Links para as fichas a partir de códigos de resultado. */
export const fichaHref = {
  mbti: (type: string) => `/ficha/mbti-${type.toLowerCase()}`,
  funcao: (fn: string) => `/ficha/funcao-${fn.toLowerCase()}`,
  socionics: (code: string) => `/ficha/socionics-${code.toLowerCase()}`,
  eneagrama: (t: number) => `/ficha/eneagrama-${t}`,
  instinto: (i: string) => `/ficha/instinto-${i}`,
  bigfive: (f: string) => `/ficha/bigfive-${f.toLowerCase()}`,
  ap: (code: string) => `/ficha/ap-${code.toLowerCase()}`,
};
