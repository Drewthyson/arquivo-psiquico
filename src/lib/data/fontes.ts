// Bibliografia do site. Regras:
// 1. Qualquer fonte pode entrar: estudo, livro, site ou fórum. O que se exige é dizer de onde veio (a origem) e,
//    na nota, o que foi lido. Fonte que não deu para abrir não entra como lida.
// 2. O selo de A a E mede quanto a teoria foi testada, e só estudos mexem nele (`role: 'evidencia'`). O selo informa;
//    ele não barra nenhum texto.
// 3. Todo DOI foi conferido no Crossref; livros sem DOI foram conferidos em catálogos de bibliotecas ou livrarias.
//    Quando um dado não pôde ser confirmado, a nota diz isso.

import type { Origem, Section, SystemId } from '../types';

export const FONTES_CONFERIDAS_EM = 'dezembro de 2026';

/** Onde a fonte é usada: um sistema do site, os critérios dos selos ou o método estatístico. */
export type FonteGroup = SystemId | 'criterios' | 'metodo';

export type FonteKind =
  | 'meta-analise'
  | 'revisao'
  | 'artigo'
  | 'manual'
  | 'livro'
  | 'obra-original'
  | 'divulgacao'
  | 'site'
  | 'forum'
  | 'norma';

/** evidencia = testa a teoria · teoria = descreve o que a teoria diz · metodo = critérios e cálculo. */
export type FonteRole = 'evidencia' | 'teoria' | 'metodo';

export interface Fonte {
  /** Âncora estável em /fontes. */
  id: string;
  /** Grupos em que a fonte é usada; ela aparece listada no primeiro. */
  groups: FonteGroup[];
  role: FonteRole;
  kind: FonteKind;
  /** "Sobrenome, I." de cada autor, na ordem da publicação (ou o nome da instituição). */
  authors: string[];
  /** Os nomes acima são organizadores do volume. */
  editors?: boolean;
  /** Forma curta para citação, quando não dá para derivar dos sobrenomes. */
  short?: string;
  year: number;
  /** Ano da versão original, quando a citada é uma republicação. */
  originalYear?: number;
  title: string;
  /** Periódico, volume(número) e páginas — ou editora. */
  where?: string;
  doi?: string;
  /** Página da internet, quando não há DOI. */
  url?: string;
  /** Aparece como fonte principal nas fichas do sistema. */
  key?: boolean;
  note?: string;
}

export const KIND_INFO: Record<FonteKind, { label: string; rank: number }> = {
  'meta-analise': { label: 'Meta-análise', rank: 1 },
  revisao: { label: 'Revisão', rank: 2 },
  artigo: { label: 'Artigo revisado por pares', rank: 3 },
  manual: { label: 'Manual técnico', rank: 4 },
  livro: { label: 'Livro acadêmico', rank: 5 },
  'obra-original': { label: 'Obra do criador da teoria', rank: 6 },
  divulgacao: { label: 'Livro de divulgação', rank: 7 },
  site: { label: 'Site da comunidade', rank: 8 },
  forum: { label: 'Fórum', rank: 9 },
  norma: { label: 'Norma profissional', rank: 10 },
};

export const ORIGEM_INFO: Record<Origem, { label: string; description: string }> = {
  estudo: { label: 'Estudo', description: 'Pesquisa publicada, livro acadêmico, manual técnico ou norma. Só estudos mudam um selo.' },
  autor: { label: 'Autor da teoria', description: 'Quem criou ou divulgou a teoria, em livro próprio. Conta o que a teoria diz.' },
  site: { label: 'Site', description: 'Página escrita ou reunida pela comunidade. Conta como a teoria é entendida e usada hoje.' },
  forum: { label: 'Fórum', description: 'Discussão entre pessoas interessadas no assunto. É relato e opinião, e pode mudar de um tópico para outro.' },
  deducao: { label: 'Dedução nossa', description: 'Conclusão deste site a partir da teoria, sem uma fonte que diga exatamente isso.' },
};

export const ORIGEM_ORDER = Object.keys(ORIGEM_INFO) as Origem[];

export function origemOf(f: Fonte): Origem {
  switch (f.kind) {
    case 'obra-original':
    case 'divulgacao':
      return 'autor';
    case 'site':
    case 'forum':
      return f.kind;
    default:
      return 'estudo';
  }
}

export const FONTES: Fonte[] = [
  // ------------------------------------------------------------ Critérios dos selos
  {
    id: 'aera-2014',
    groups: ['criterios'],
    role: 'metodo',
    kind: 'norma',
    authors: ['American Educational Research Association', 'American Psychological Association', 'National Council on Measurement in Education'],
    short: 'AERA, APA & NCME',
    year: 2014,
    title: 'Standards for educational and psychological testing',
    where: 'American Educational Research Association',
    note: 'Referência internacional para julgar a confiabilidade e a validade de testes. É a base dos critérios dos selos.',
  },
  {
    id: 'messick-1995',
    groups: ['criterios'],
    role: 'metodo',
    kind: 'artigo',
    authors: ['Messick, S.'],
    year: 1995,
    title: 'Validity of psychological assessment: Validation of inferences from persons’ responses and performances as scientific inquiry into score meaning',
    where: 'American Psychologist, 50(9), 741–749',
    doi: '10.1037/0003-066X.50.9.741',
    note: 'Validade como acúmulo de vários tipos de evidência, não como um carimbo único.',
  },
  {
    id: 'lilienfeld-2015',
    groups: ['criterios'],
    role: 'metodo',
    kind: 'livro',
    authors: ['Lilienfeld, S. O.', 'Lynn, S. J.', 'Lohr, J. M.'],
    editors: true,
    year: 2015,
    title: 'Science and pseudoscience in clinical psychology (2ª ed.)',
    where: 'Guilford Press',
    note: 'Sinais que distinguem teorias testadas de teorias que apenas se afirmam.',
  },
  {
    id: 'cfp-2022',
    groups: ['criterios'],
    role: 'metodo',
    kind: 'norma',
    authors: ['Conselho Federal de Psicologia'],
    short: 'CFP',
    year: 2022,
    title: 'Resolução CFP nº 31, de 15 de dezembro de 2022',
    where: 'Diário Oficial da União',
    note: 'No Brasil, a avaliação psicológica profissional usa testes com parecer favorável no SATEPSI. Este site não é um teste psicológico nesse sentido.',
  },

  // ------------------------------------------------------------ Método estatístico
  {
    id: 'student-1908',
    groups: ['metodo'],
    role: 'metodo',
    kind: 'artigo',
    authors: ['Student'],
    year: 1908,
    title: 'The probable error of a mean',
    where: 'Biometrika, 6(1), 1–25',
    doi: '10.1093/biomet/6.1.1',
    note: 'Distribuição t, usada nos intervalos de 95% do Big Five. “Student” era o pseudônimo de W. S. Gosset.',
  },
  {
    id: 'jeffreys-1946',
    groups: ['metodo'],
    role: 'metodo',
    kind: 'artigo',
    authors: ['Jeffreys, H.'],
    year: 1946,
    title: 'An invariant form for the prior probability in estimation problems',
    where: 'Proceedings of the Royal Society of London. Series A, 186(1007), 453–461',
    doi: '10.1098/rspa.1946.0056',
    note: 'Prior de Jeffreys, usado no modelo Dirichlet da Psicosofia.',
  },
  {
    id: 'metropolis-ulam-1949',
    groups: ['metodo'],
    role: 'metodo',
    kind: 'artigo',
    authors: ['Metropolis, N.', 'Ulam, S.'],
    year: 1949,
    title: 'The Monte Carlo method',
    where: 'Journal of the American Statistical Association, 44(247), 335–341',
    doi: '10.1080/01621459.1949.10483310',
    note: 'Simulações usadas no Eneagrama e na Psicosofia.',
  },
  {
    id: 'gelman-2013',
    groups: ['metodo'],
    role: 'metodo',
    kind: 'livro',
    authors: ['Gelman, A.', 'Carlin, J. B.', 'Stern, H. S.', 'Dunson, D. B.', 'Vehtari, A.', 'Rubin, D. B.'],
    year: 2013,
    title: 'Bayesian data analysis (3ª ed.)',
    where: 'Chapman & Hall/CRC',
    doi: '10.1201/b16018',
    note: 'Probabilidades a posteriori de cada resultado.',
  },
  {
    id: 'paulhus-1991',
    groups: ['metodo'],
    role: 'metodo',
    kind: 'revisao',
    authors: ['Paulhus, D. L.'],
    year: 1991,
    title: 'Measurement and control of response bias',
    where:
      'Em J. P. Robinson, P. R. Shaver & L. S. Wrightsman (Orgs.), Measures of personality and social psychological attitudes (pp. 17–59). Academic Press',
    doi: '10.1016/B978-0-12-590241-0.50006-X',
    note: 'Aquiescência e desejabilidade social, verificadas nos alertas de qualidade.',
  },
  {
    id: 'meade-craig-2012',
    groups: ['metodo'],
    role: 'metodo',
    kind: 'artigo',
    authors: ['Meade, A. W.', 'Craig, S. B.'],
    year: 2012,
    title: 'Identifying careless responses in survey data',
    where: 'Psychological Methods, 17(3), 437–455',
    doi: '10.1037/a0028085',
    note: 'Como identificar respostas descuidadas.',
  },
  {
    id: 'huang-2012',
    groups: ['metodo'],
    role: 'metodo',
    kind: 'artigo',
    authors: ['Huang, J. L.', 'Curran, P. G.', 'Keeney, J.', 'Poposki, E. M.', 'DeShon, R. P.'],
    year: 2012,
    title: 'Detecting and deterring insufficient effort responding to surveys',
    where: 'Journal of Business and Psychology, 27(1), 99–114',
    doi: '10.1007/s10869-011-9231-8',
    note: 'Tempo de resposta muito curto como sinal de pressa.',
  },
  {
    id: 'curran-2016',
    groups: ['metodo'],
    role: 'metodo',
    kind: 'revisao',
    authors: ['Curran, P. G.'],
    year: 2016,
    title: 'Methods for the detection of carelessly invalid responses in survey data',
    where: 'Journal of Experimental Social Psychology, 66, 4–19',
    doi: '10.1016/j.jesp.2015.07.006',
    note: 'Sequências longas de respostas iguais e outros padrões suspeitos.',
  },

  // ------------------------------------------------------------ Big Five
  {
    id: 'allport-odbert-1936',
    groups: ['bigfive'],
    role: 'teoria',
    kind: 'artigo',
    authors: ['Allport, G. W.', 'Odbert, H. S.'],
    year: 1936,
    title: 'Trait-names: A psycho-lexical study',
    where: 'Psychological Monographs, 47(1), i–171',
    doi: '10.1037/h0093360',
    note: 'Hipótese léxica: os traços importantes de personalidade ficam registrados na língua.',
  },
  {
    id: 'john-srivastava-1999',
    groups: ['bigfive'],
    role: 'teoria',
    kind: 'revisao',
    authors: ['John, O. P.', 'Srivastava, S.'],
    year: 1999,
    title: 'The Big Five trait taxonomy: History, measurement, and theoretical perspectives',
    where: 'Em L. A. Pervin & O. P. John (Orgs.), Handbook of personality: Theory and research (2ª ed., pp. 102–138). Guilford Press',
    note: 'História e principais medidas do modelo.',
  },
  {
    id: 'costa-mccrae-1992',
    groups: ['bigfive'],
    role: 'teoria',
    kind: 'manual',
    authors: ['Costa, P. T., Jr.', 'McCrae, R. R.'],
    year: 1992,
    title: 'Revised NEO Personality Inventory (NEO-PI-R) and NEO Five-Factor Inventory (NEO-FFI) professional manual',
    where: 'Psychological Assessment Resources',
    note: 'Nomes das seis facetas de cada fator.',
  },
  {
    id: 'tupes-christal-1992',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Tupes, E. C.', 'Christal, R. E.'],
    year: 1992,
    originalYear: 1961,
    title: 'Recurrent personality factors based on trait ratings',
    where: 'Journal of Personality, 60(2), 225–251',
    doi: '10.1111/j.1467-6494.1992.tb00973.x',
    note: 'Relatório técnico de 1961 da Força Aérea dos EUA, republicado em 1992: um dos primeiros estudos a encontrar os cinco fatores.',
  },
  {
    id: 'norman-1963',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Norman, W. T.'],
    year: 1963,
    title: 'Toward an adequate taxonomy of personality attributes: Replicated factor structure in peer nomination personality ratings',
    where: 'Journal of Abnormal and Social Psychology, 66(6), 574–583',
    doi: '10.1037/h0040291',
    note: 'Os cinco fatores se repetem em avaliações feitas por colegas.',
  },
  {
    id: 'mccrae-costa-1987',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['McCrae, R. R.', 'Costa, P. T., Jr.'],
    year: 1987,
    title: 'Validation of the five-factor model of personality across instruments and observers',
    where: 'Journal of Personality and Social Psychology, 52(1), 81–90',
    doi: '10.1037/0022-3514.52.1.81',
    note: 'Os mesmos fatores aparecem no autorrelato e na avaliação feita por outras pessoas.',
  },
  {
    id: 'digman-1990',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'revisao',
    authors: ['Digman, J. M.'],
    year: 1990,
    title: 'Personality structure: Emergence of the five-factor model',
    where: 'Annual Review of Psychology, 41, 417–440',
    doi: '10.1146/annurev.ps.41.020190.002221',
    note: 'Como o modelo surgiu e se consolidou.',
  },
  {
    id: 'goldberg-1990',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Goldberg, L. R.'],
    year: 1990,
    title: 'An alternative “description of personality”: The Big-Five factor structure',
    where: 'Journal of Personality and Social Psychology, 59(6), 1216–1229',
    doi: '10.1037/0022-3514.59.6.1216',
    note: 'Os cinco fatores em grandes listas de adjetivos.',
  },
  {
    id: 'goldberg-1992',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Goldberg, L. R.'],
    year: 1992,
    title: 'The development of markers for the Big-Five factor structure',
    where: 'Psychological Assessment, 4(1), 26–42',
    doi: '10.1037/1040-3590.4.1.26',
    key: true,
    note: 'Marcadores que deram origem aos 50 itens do IPIP usados no teste deste site.',
  },
  {
    id: 'goldberg-2006',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Goldberg, L. R.', 'Johnson, J. A.', 'Eber, H. W.', 'Hogan, R.', 'Ashton, M. C.', 'Cloninger, C. R.', 'Gough, H. G.'],
    year: 2006,
    title: 'The International Personality Item Pool and the future of public-domain personality measures',
    where: 'Journal of Research in Personality, 40(1), 84–96',
    doi: '10.1016/j.jrp.2005.08.007',
    note: 'IPIP: itens de domínio público, com estudos de validade.',
  },
  {
    id: 'mccrae-costa-1997',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['McCrae, R. R.', 'Costa, P. T., Jr.'],
    year: 1997,
    title: 'Personality trait structure as a human universal',
    where: 'American Psychologist, 52(5), 509–516',
    doi: '10.1037/0003-066X.52.5.509',
    key: true,
    note: 'A estrutura de cinco fatores se repete em várias línguas e culturas.',
  },
  {
    id: 'schmitt-2007',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Schmitt, D. P.', 'Allik, J.', 'McCrae, R. R.', 'Benet-Martínez, V.'],
    year: 2007,
    title: 'The geographic distribution of Big Five personality traits: Patterns and profiles of human self-description across 56 nations',
    where: 'Journal of Cross-Cultural Psychology, 38(2), 173–212',
    doi: '10.1177/0022022106297299',
    note: 'Os cinco fatores em 56 países.',
  },
  {
    id: 'hutz-1998',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Hutz, C. S.', 'Nunes, C. H.', 'Silveira, A. D.', 'Serra, J.', 'Anton, M.', 'Wieczorek, L. S.'],
    year: 1998,
    title: 'O desenvolvimento de marcadores para a avaliação da personalidade no modelo dos cinco grandes fatores',
    where: 'Psicologia: Reflexão e Crítica, 11(2), 395–411',
    doi: '10.1590/S0102-79721998000200015',
    key: true,
    note: 'Marcadores dos cinco fatores desenvolvidos em português do Brasil.',
  },
  {
    id: 'nunes-2010',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'manual',
    authors: ['Nunes, C. H. S. S.', 'Hutz, C. S.', 'Nunes, M. F. O.'],
    year: 2010,
    title: 'Bateria Fatorial de Personalidade (BFP): Manual técnico',
    where: 'Casa do Psicólogo',
    note: 'Instrumento brasileiro do modelo, com estudos em amostras brasileiras.',
  },
  {
    id: 'roberts-delvecchio-2000',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Roberts, B. W.', 'DelVecchio, W. F.'],
    year: 2000,
    title: 'The rank-order consistency of personality traits from childhood to old age: A quantitative review of longitudinal studies',
    where: 'Psychological Bulletin, 126(1), 3–25',
    doi: '10.1037/0033-2909.126.1.3',
    note: 'Os traços ficam mais estáveis com a idade.',
  },
  {
    id: 'roberts-2006',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Roberts, B. W.', 'Walton, K. E.', 'Viechtbauer, W.'],
    year: 2006,
    title: 'Patterns of mean-level change in personality traits across the life course: A meta-analysis of longitudinal studies',
    where: 'Psychological Bulletin, 132(1), 1–25',
    doi: '10.1037/0033-2909.132.1.1',
    note: 'Como os traços mudam, em média, ao longo da vida.',
  },
  {
    id: 'roberts-2017',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Roberts, B. W.', 'Luo, J.', 'Briley, D. A.', 'Chow, P. I.', 'Su, R.', 'Hill, P. L.'],
    year: 2017,
    title: 'A systematic review of personality trait change through intervention',
    where: 'Psychological Bulletin, 143(2), 117–141',
    doi: '10.1037/bul0000088',
    note: 'Traços mudam com intervenções, sobretudo a estabilidade emocional.',
  },
  {
    id: 'vukasovic-bratko-2015',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Vukasović, T.', 'Bratko, D.'],
    year: 2015,
    title: 'Heritability of personality: A meta-analysis of behavior genetic studies',
    where: 'Psychological Bulletin, 141(4), 769–785',
    doi: '10.1037/bul0000017',
    note: 'Cerca de 40% das diferenças de personalidade entre pessoas estão associadas a fatores genéticos.',
  },
  {
    id: 'barrick-mount-1991',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Barrick, M. R.', 'Mount, M. K.'],
    year: 1991,
    title: 'The Big Five personality dimensions and job performance: A meta-analysis',
    where: 'Personnel Psychology, 44(1), 1–26',
    doi: '10.1111/j.1744-6570.1991.tb00688.x',
    note: 'Traços e desempenho no trabalho.',
  },
  {
    id: 'poropat-2009',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Poropat, A. E.'],
    year: 2009,
    title: 'A meta-analysis of the five-factor model of personality and academic performance',
    where: 'Psychological Bulletin, 135(2), 322–338',
    doi: '10.1037/a0014996',
    note: 'Traços e desempenho acadêmico.',
  },
  {
    id: 'ozer-2006',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'revisao',
    authors: ['Ozer, D. J.', 'Benet-Martínez, V.'],
    year: 2006,
    title: 'Personality and the prediction of consequential outcomes',
    where: 'Annual Review of Psychology, 57, 401–421',
    doi: '10.1146/annurev.psych.57.102904.190127',
    note: 'Traços e desfechos importantes da vida.',
  },
  {
    id: 'roberts-2007',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Roberts, B. W.', 'Kuncel, N. R.', 'Shiner, R.', 'Caspi, A.', 'Goldberg, L. R.'],
    year: 2007,
    title: 'The power of personality: The comparative validity of personality traits, socioeconomic status, and cognitive ability for predicting important life outcomes',
    where: 'Perspectives on Psychological Science, 2(4), 313–345',
    doi: '10.1111/j.1745-6916.2007.00047.x',
    key: true,
    note: 'Traços preveem mortalidade, divórcio e carreira tanto quanto nível socioeconômico e capacidade cognitiva.',
  },
  {
    id: 'soto-2019',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Soto, C. J.'],
    year: 2019,
    title: 'How replicable are links between personality traits and consequential life outcomes? The Life Outcomes of Personality Replication Project',
    where: 'Psychological Science, 30(5), 711–727',
    doi: '10.1177/0956797619831612',
    key: true,
    note: 'Replicação em larga escala: a maioria das associações entre traços e desfechos de vida se repetiu.',
  },
  {
    id: 'kotov-2010',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Kotov, R.', 'Gamez, W.', 'Schmidt, F.', 'Watson, D.'],
    year: 2010,
    title: 'Linking “big” personality traits to anxiety, depressive, and substance use disorders: A meta-analysis',
    where: 'Psychological Bulletin, 136(5), 768–821',
    doi: '10.1037/a0020327',
    note: 'Traços e transtornos de ansiedade, depressão e uso de substâncias.',
  },
  {
    id: 'bogg-roberts-2004',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Bogg, T.', 'Roberts, B. W.'],
    year: 2004,
    title: 'Conscientiousness and health-related behaviors: A meta-analysis of the leading behavioral contributors to mortality',
    where: 'Psychological Bulletin, 130(6), 887–919',
    doi: '10.1037/0033-2909.130.6.887',
    note: 'Conscienciosidade e comportamentos de saúde.',
  },
  {
    id: 'kern-friedman-2008',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Kern, M. L.', 'Friedman, H. S.'],
    year: 2008,
    title: 'Do conscientious individuals live longer? A quantitative review',
    where: 'Health Psychology, 27(5), 505–512',
    doi: '10.1037/0278-6133.27.5.505',
    note: 'Conscienciosidade e longevidade.',
  },
  {
    id: 'steel-2008',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Steel, P.', 'Schmidt, J.', 'Shultz, J.'],
    year: 2008,
    title: 'Refining the relationship between personality and subjective well-being',
    where: 'Psychological Bulletin, 134(1), 138–161',
    doi: '10.1037/0033-2909.134.1.138',
    note: 'Traços e bem-estar subjetivo.',
  },
  {
    id: 'feist-1998',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Feist, G. J.'],
    year: 1998,
    title: 'A meta-analysis of personality in scientific and artistic creativity',
    where: 'Personality and Social Psychology Review, 2(4), 290–309',
    doi: '10.1207/s15327957pspr0204_5',
    note: 'Personalidade e criatividade.',
  },
  {
    id: 'ackerman-heggestad-1997',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Ackerman, P. L.', 'Heggestad, E. D.'],
    year: 1997,
    title: 'Intelligence, personality, and interests: Evidence for overlapping traits',
    where: 'Psychological Bulletin, 121(2), 219–245',
    doi: '10.1037/0033-2909.121.2.219',
    note: 'Personalidade, inteligência e interesses.',
  },
  {
    id: 'sibley-duckitt-2008',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Sibley, C. G.', 'Duckitt, J.'],
    year: 2008,
    title: 'Personality and prejudice: A meta-analysis and theoretical review',
    where: 'Personality and Social Psychology Review, 12(3), 248–279',
    doi: '10.1177/1088868308319226',
    note: 'Personalidade, autoritarismo e preconceito.',
  },
  {
    id: 'graziano-2007',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Graziano, W. G.', 'Habashi, M. M.', 'Sheese, B. E.', 'Tobin, R. M.'],
    year: 2007,
    title: 'Agreeableness, empathy, and helping: A person × situation perspective',
    where: 'Journal of Personality and Social Psychology, 93(4), 583–599',
    doi: '10.1037/0022-3514.93.4.583',
    note: 'Amabilidade, empatia e comportamentos de ajuda.',
  },
  {
    id: 'judge-2012',
    groups: ['bigfive'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Judge, T. A.', 'Livingston, B. A.', 'Hurst, C.'],
    year: 2012,
    title: 'Do nice guys—and gals—really finish last? The joint effects of sex and agreeableness on income',
    where: 'Journal of Personality and Social Psychology, 102(2), 390–407',
    doi: '10.1037/a0026021',
    note: 'Amabilidade e renda.',
  },

  // ------------------------------------------------------------ MBTI
  {
    id: 'jung-1921',
    groups: ['mbti', 'funcoes', 'socionics'],
    role: 'teoria',
    kind: 'obra-original',
    authors: ['Jung, C. G.'],
    year: 1921,
    title: 'Psychologische Typen [Tipos psicológicos]',
    where: 'Rascher',
    key: true,
    note: 'Origem comum do MBTI, das funções cognitivas e da Sociônica. Em inglês: Collected Works, v. 6 (Princeton University Press, 1971). Em português: Obra Completa, v. 6 (Vozes).',
  },
  {
    id: 'myers-1962',
    groups: ['mbti'],
    role: 'teoria',
    kind: 'manual',
    authors: ['Myers, I. B.'],
    year: 1962,
    title: 'The Myers-Briggs Type Indicator: Manual',
    where: 'Educational Testing Service',
    doi: '10.1037/14404-000',
    note: 'Primeiro manual publicado do questionário.',
  },
  {
    id: 'myers-myers-1980',
    groups: ['mbti'],
    role: 'teoria',
    kind: 'obra-original',
    authors: ['Myers, I. B.', 'Myers, P. B.'],
    year: 1980,
    title: 'Gifts differing: Understanding personality type',
    where: 'Consulting Psychologists Press',
    note: 'A teoria dos 16 tipos explicada pela criadora do MBTI.',
  },
  {
    id: 'myers-1998',
    groups: ['mbti'],
    role: 'teoria',
    kind: 'manual',
    authors: ['Myers, I. B.', 'McCaulley, M. H.', 'Quenk, N. L.', 'Hammer, A. L.'],
    year: 1998,
    title: 'MBTI manual: A guide to the development and use of the Myers-Briggs Type Indicator (3ª ed.)',
    where: 'Consulting Psychologists Press',
    key: true,
    note: 'Manual técnico oficial, com dados de confiabilidade e validade publicados pelos autores do instrumento.',
  },
  {
    id: 'keirsey-bates-1978',
    groups: ['mbti'],
    role: 'teoria',
    kind: 'divulgacao',
    authors: ['Keirsey, D.', 'Bates, M.'],
    year: 1978,
    title: 'Please understand me: Character and temperament types',
    where: 'Prometheus Nemesis',
    note: 'Origem dos quatro temperamentos (NT, NF, SJ, SP). Não têm validação própria.',
  },
  {
    id: 'keirsey-1998',
    groups: ['mbti'],
    role: 'teoria',
    kind: 'divulgacao',
    authors: ['Keirsey, D.'],
    year: 1998,
    title: 'Please understand me II: Temperament, character, intelligence',
    where: 'Prometheus Nemesis',
    note: 'Nomes dos temperamentos usados nas fichas (Racionais, Idealistas, Guardiões e Artesãos).',
  },
  {
    id: 'mccrae-costa-1989',
    groups: ['mbti'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['McCrae, R. R.', 'Costa, P. T., Jr.'],
    year: 1989,
    title: 'Reinterpreting the Myers-Briggs Type Indicator from the perspective of the five-factor model of personality',
    where: 'Journal of Personality, 57(1), 17–40',
    doi: '10.1111/j.1467-6494.1989.tb00759.x',
    key: true,
    note: 'Os quatro eixos se relacionam com Extroversão, Abertura, Amabilidade e Conscienciosidade. É a base da comparação Sociônica × Big Five do dossiê, que usa o equivalente do MBTI.',
  },
  {
    id: 'furnham-1996',
    groups: ['mbti'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Furnham, A.'],
    year: 1996,
    title: 'The big five versus the big four: The relationship between the Myers-Briggs Type Indicator (MBTI) and NEO-PI five factor model of personality',
    where: 'Personality and Individual Differences, 21(2), 303–307',
    doi: '10.1016/0191-8869(96)00033-5',
    note: 'Replicação da relação entre MBTI e Big Five.',
  },
  {
    id: 'capraro-2002',
    groups: ['mbti'],
    role: 'evidencia',
    kind: 'meta-analise',
    authors: ['Capraro, R. M.', 'Capraro, M. M.'],
    year: 2002,
    title: 'Myers-Briggs Type Indicator score reliability across studies: A meta-analytic reliability generalization study',
    where: 'Educational and Psychological Measurement, 62(4), 590–602',
    doi: '10.1177/0013164402062004004',
    note: 'Confiabilidade das quatro escalas em muitos estudos.',
  },
  {
    id: 'bess-harvey-2002',
    groups: ['mbti'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Bess, T. L.', 'Harvey, R. J.'],
    year: 2002,
    title: 'Bimodal score distributions and the Myers-Briggs Type Indicator: Fact or artifact?',
    where: 'Journal of Personality Assessment, 78(1), 176–186',
    doi: '10.1207/S15327752JPA7801_11',
    note: 'A suposta divisão das pessoas em dois grupos por eixo é efeito do jeito de pontuar.',
  },
  {
    id: 'arnau-2003',
    groups: ['mbti'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Arnau, R. C.', 'Green, B. A.', 'Rosen, D. H.', 'Gleaves, D. H.', 'Melancon, J. G.'],
    year: 2003,
    title: 'Are Jungian preferences really categorical? An empirical investigation using taxometric analysis',
    where: 'Personality and Individual Differences, 34(2), 233–251',
    doi: '10.1016/S0191-8869(02)00040-5',
    key: true,
    note: 'As preferências se comportam como dimensões contínuas, não como categorias.',
  },
  {
    id: 'pittenger-2005',
    groups: ['mbti'],
    role: 'evidencia',
    kind: 'revisao',
    authors: ['Pittenger, D. J.'],
    year: 2005,
    title: 'Cautionary comments regarding the Myers-Briggs Type Indicator',
    where: 'Consulting Psychology Journal: Practice and Research, 57(3), 210–221',
    doi: '10.1037/1065-9293.57.3.210',
    key: true,
    note: 'Limites de confiabilidade e validade da classificação em 16 tipos.',
  },
  {
    id: 'boyle-1995',
    groups: ['mbti'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Boyle, G. J.'],
    year: 1995,
    title: 'Myers-Briggs Type Indicator (MBTI): Some psychometric limitations',
    where: 'Australian Psychologist, 30(1), 71–74',
    doi: '10.1111/j.1742-9544.1995.tb01750.x',
    note: 'Limitações psicométricas do questionário.',
  },
  {
    id: 'stein-swan-2019',
    groups: ['mbti'],
    role: 'evidencia',
    kind: 'revisao',
    authors: ['Stein, R.', 'Swan, A. B.'],
    year: 2019,
    title: 'Evaluating the validity of Myers-Briggs Type Indicator theory: A teaching tool and window into intuitive psychology',
    where: 'Social and Personality Psychology Compass, 13(2), e12434',
    doi: '10.1111/spc3.12434',
    note: 'Avaliação recente das previsões da teoria do MBTI.',
  },

  // ------------------------------------------------------------ MBTI: ordem das funções
  {
    id: 'grant-1983',
    groups: ['mbti'],
    role: 'teoria',
    kind: 'obra-original',
    authors: ['Grant, W. H.', 'Thompson, M.', 'Clarke, T. E.'],
    year: 1983,
    title: 'From image to likeness: A Jungian path in the Gospel journey',
    where: 'Paulist Press',
    note: 'Origem da ordem dominante–auxiliar–terciária–inferior usada nas fichas de MBTI.',
  },
  {
    id: 'beebe-2016',
    groups: ['mbti'],
    role: 'teoria',
    kind: 'obra-original',
    authors: ['Beebe, J.'],
    year: 2016,
    title: 'Energies and patterns in psychological type',
    where: 'Routledge',
    doi: '10.4324/9781315685946',
    note: 'Modelo de oito funções por posição.',
  },
  {
    id: 'loomis-singer-1980',
    groups: ['mbti'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Loomis, M.', 'Singer, J.'],
    year: 1980,
    title: 'Testing the bipolar assumption in Jung’s typology',
    where: 'Journal of Analytical Psychology, 25(4), 351–356',
    doi: '10.1111/j.1465-5922.1980.00351.x',
    note: 'Com perguntas sem escolha forçada, a oposição rígida entre funções prevista pela teoria não se confirmou.',
  },
  {
    id: 'reynierse-2009',
    groups: ['mbti'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Reynierse, J. H.'],
    year: 2009,
    title: 'The case against type dynamics',
    where: 'Journal of Psychological Type',
    note: 'Dados do próprio MBTI não sustentam a “dinâmica de tipos”: os efeitos se explicam pela soma das preferências. Volume e páginas não puderam ser conferidos.',
  },

  // ------------------------------------------------------------ Eneagrama e instintos
  {
    id: 'naranjo-1994',
    groups: ['eneagrama', 'instintos'],
    role: 'teoria',
    kind: 'obra-original',
    authors: ['Naranjo, C.'],
    year: 1994,
    title: 'Character and neurosis: An integrative view',
    where: 'Gateways/IDHHB',
    key: true,
    note: 'Paixões, fixações e os 27 subtipos, por um dos introdutores do Eneagrama da personalidade.',
  },
  {
    id: 'riso-hudson-1999',
    groups: ['eneagrama'],
    role: 'teoria',
    kind: 'divulgacao',
    authors: ['Riso, D. R.', 'Hudson, R.'],
    year: 1999,
    title: 'The wisdom of the Enneagram: The complete guide to psychological and spiritual growth for the nine personality types',
    where: 'Bantam Books',
    note: 'Desejos e medos centrais dos nove tipos.',
  },
  {
    id: 'hook-2021',
    groups: ['eneagrama', 'instintos'],
    role: 'evidencia',
    kind: 'revisao',
    authors: ['Hook, J. N.', 'Hall, T. W.', 'Davis, D. E.', 'Van Tongeren, D. R.', 'Conner, M.'],
    year: 2021,
    title: 'The Enneagram: A systematic review of the literature and directions for future research',
    where: 'Journal of Clinical Psychology, 77(4), 865–883',
    doi: '10.1002/jclp.23097',
    key: true,
    note: 'Revisão sistemática de 104 amostras: evidência mista de confiabilidade e validade, e pouca pesquisa sobre asas e movimentos entre tipos.',
  },
  {
    id: 'wagner-walker-1983',
    groups: ['eneagrama'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Wagner, J. P.', 'Walker, R. E.'],
    year: 1983,
    title: 'Reliability and validity study of a Sufi personality typology: The Enneagram',
    where: 'Journal of Clinical Psychology, 39(5), 712–717',
    doi: '10.1002/1097-4679(198309)39:5<712::AID-JCLP2270390511>3.0.CO;2-3',
    note: 'Um dos primeiros estudos empíricos do Eneagrama.',
  },
  {
    id: 'newgent-2004',
    groups: ['eneagrama'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Newgent, R. A.', 'Parr, P. H.', 'Newman, I.', 'Wiggins, K. K.'],
    year: 2004,
    title: 'The Riso-Hudson Enneagram Type Indicator: Estimates of reliability and validity',
    where: 'Measurement and Evaluation in Counseling and Development, 36(4), 226–237',
    doi: '10.1080/07481756.2004.11909744',
    key: true,
    note: 'Confiabilidade e validade do RHETI, o questionário de Riso e Hudson.',
  },

  // ------------------------------------------------------------ Sociônica
  {
    id: 'kovalenko-zvonareva-2021',
    groups: ['socionics'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Kovalenko, R. K.', 'Zvonareva, N. A.'],
    year: 2021,
    title:
      'Исследование взаимосвязи между соционическим типом и моделью «большая пятерка» [Relação entre o tipo sociônico e o modelo dos cinco grandes fatores]',
    where: 'Психолог [Psicólogo], (3), 62–88',
    doi: '10.25136/2409-8701.2021.3.35353',
    key: true,
    note: 'O resumo relata correlações entre fatores do Big Five e características da Sociônica. Os autores são da própria área e só tivemos acesso ao resumo, sem o tamanho da amostra. Em russo.',
  },
  {
    id: 'augustinaviciute-1998',
    groups: ['socionics', 'funcoes'],
    role: 'teoria',
    kind: 'obra-original',
    authors: ['Augustinavičiūtė, A.'],
    year: 1998,
    title: 'Соционика: Введение [Sociônica: introdução]',
    where: 'Terra Fantastica / АСТ. Coletânea organizada por L. Filippov',
    url: 'https://www.livelib.ru/book/1000531932-sotsionika-vvedenie-aushra-augustinavichyute',
    key: true,
    note: 'Reúne ensaios da criadora da Sociônica escritos nos anos 1970–80. ISBN 5-237-00708-2. Em russo.',
  },
  {
    id: 'augustinaviciute-2008-socion',
    groups: ['socionics'],
    role: 'teoria',
    kind: 'obra-original',
    authors: ['Augustinavičiūtė, A.'],
    year: 2008,
    title: 'Социон [Socion]',
    where: 'Чёрная белка, 192 p.',
    url: 'https://www.livelib.ru/book/1000360333-sotsion-augustinavichute-a',
    note: 'Inclui “Sobre a natureza dual do homem” e “Socion”, segundo o catálogo da livraria. ISBN 978-5-98982-004-7. Em russo.',
  },
  {
    id: 'augustinaviciute-2008-socionica',
    groups: ['socionics'],
    role: 'teoria',
    kind: 'obra-original',
    authors: ['Augustinavičiūtė, A.'],
    year: 2008,
    title: 'Соционика [Sociônica]',
    where: 'Чёрная белка, 568 p.',
    url: 'https://knigaplus.ru/katalog/books/psihology/socionika_44885/',
    note: 'Apresentada pela livraria como as obras completas da autora. ISBN 978-5-98982-005-4. Em russo.',
  },
  {
    id: 'kepinski-1974',
    groups: ['socionics'],
    role: 'teoria',
    kind: 'livro',
    authors: ['Kępiński, A.'],
    year: 1974,
    title: 'Melancholia',
    key: true,
    note: 'Descrição mais detalhada do metabolismo da informação, a ideia em que a Sociônica se apoia, segundo a Wikipédia em inglês. Não confirmamos a editora desta edição; a 3ª, de 1985, é da PZWL. Em polonês.',
  },
  {
    id: 'sociotype',
    groups: ['socionics', 'funcoes'],
    role: 'teoria',
    kind: 'site',
    authors: ['Sociotype.com'],
    year: 2026,
    title: 'Socionics',
    url: 'https://sociotype.com/socionics',
    key: true,
    note: 'Referência em inglês para o Modelo A, as funções e as quadras. O próprio site diz que o Modelo A não foi validado por pesquisas. Conferimos ali a ordem das oito funções e a quadra dos 16 tipos.',
  },
  {
    id: 'sociotype-elements',
    groups: ['funcoes'],
    role: 'teoria',
    kind: 'site',
    authors: ['Sociotype.com'],
    year: 2026,
    title: 'Information elements',
    url: 'https://sociotype.com/socionics/information_elements',
    key: true,
    note: 'Definições das oito funções na Sociônica, em inglês. As fichas de Funções resumem com as nossas palavras o que cada página diz sobre a função e sobre as posições Base, Vulnerável e Sugestiva.',
  },
  {
    id: 'wikisocion-dimensionality',
    groups: ['socionics'],
    role: 'teoria',
    kind: 'site',
    authors: ['Wikisocion'],
    year: 2026,
    title: 'Dimensionality',
    url: 'https://wikisocion.github.io/content/dimensionality.html',
    note: 'Atribui a dimensionalidade das funções a socionistas de Kiev, entre eles Bukalov e Yermak. É a ideia que o teste usa para prever a força de cada função.',
  },
  {
    id: 'wikisocion-elementos',
    groups: ['funcoes', 'socionics'],
    role: 'teoria',
    kind: 'site',
    authors: ['Wikisocion'],
    year: 2026,
    title: 'Information elements',
    url: 'https://wikisocion.github.io/content/elements.html',
    key: true,
    note: 'Página de cada uma das oito funções, em inglês, com o que ela percebe e como aparece em cada posição do Modelo A. As perguntas do teste de Sociônica partem destas descrições.',
  },
  {
    id: 'wikisocion-vocabulario',
    groups: ['funcoes'],
    role: 'teoria',
    kind: 'site',
    authors: ['Wikisocion'],
    year: 2026,
    title: 'Vocabulary',
    url: 'https://wikisocion.github.io/content/vocabulary.html',
    note: 'Lista de palavras e frases que a comunidade associa a cada função, em inglês. As frases das nossas fichas são outras, escritas em português.',
  },
  {
    id: 'perfis-filatova',
    groups: ['socionics'],
    role: 'teoria',
    kind: 'site',
    authors: ['Filatova, E. S.'],
    year: 2026,
    title: 'Socionics type descriptions by Filatova',
    where: 'Wikisocion',
    url: 'https://wikisocion.github.io/content/profile_filatova.html',
    key: true,
    note: 'Descrição dos 16 tipos, traduzida para o inglês pela comunidade. O ano é o da nossa leitura; a página não informa a data do original.',
  },
  {
    id: 'perfis-gulenko',
    groups: ['socionics'],
    role: 'teoria',
    kind: 'site',
    authors: ['Gulenko, V. V.'],
    year: 2026,
    title: 'Type profiles by Gulenko',
    where: 'Wikisocion',
    url: 'https://wikisocion.github.io/content/ILE_gulenko.html',
    key: true,
    note: 'Um perfil para cada tipo, em inglês, com texto geral e detalhado. O link abre o de ILE; os outros têm o mesmo endereço, com a sigla do tipo no lugar de ILE. O ano é o da nossa leitura.',
  },
  {
    id: 'subtipos-meged-ovcharov',
    groups: ['socionics'],
    role: 'teoria',
    kind: 'site',
    authors: ['Meged, V.', 'Ovcharov, A.'],
    year: 2026,
    title: 'Subtypes',
    where: 'Wikisocion',
    url: 'https://wikisocion.github.io/content/ILE_subtypes.html',
    note: 'Dois subtipos para cada tipo, em inglês. O link abre os de ILE; os outros têm o mesmo endereço, com a sigla do tipo no lugar de ILE. O ano é o da nossa leitura.',
  },
  {
    id: 'wikisocion-relacoes',
    groups: ['socionics'],
    role: 'teoria',
    kind: 'site',
    authors: ['Wikisocion'],
    year: 2026,
    title: 'Intertype relations',
    url: 'https://wikisocion.github.io/content/intertype.html',
    note: 'Tabela das relações entre os 16 tipos e textos de vários autores sobre cada uma. É de lá o relato de R. K. Sedih sobre a relação de conflito.',
  },

  // ------------------------------------------------------------ Psicosofia
  {
    id: 'afanasyev-1993',
    groups: ['ap'],
    role: 'teoria',
    kind: 'obra-original',
    authors: ['Afanasyev, A. Yu.'],
    year: 1993,
    title: 'Синтаксис любви [Sintaxe do amor]',
    key: true,
    note: 'Livro em que a Psicosofia foi apresentada. O ano da 1ª edição vem de fontes da comunidade; não encontramos registro bibliográfico confiável.',
  },

  // ------------------------------------------------------------ Signos
  {
    id: 'tester-1987',
    groups: ['signos'],
    role: 'teoria',
    kind: 'livro',
    authors: ['Tester, S. J.'],
    year: 1987,
    title: 'A history of Western astrology',
    where: 'Boydell Press',
    key: true,
    note: 'História acadêmica da tradição astrológica ocidental.',
  },
  {
    id: 'carlson-1985',
    groups: ['signos'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Carlson, S.'],
    year: 1985,
    title: 'A double-blind test of astrology',
    where: 'Nature, 318(6045), 419–425',
    doi: '10.1038/318419a0',
    key: true,
    note: 'Astrólogos não conseguiram associar mapas natais a perfis de personalidade acima do acaso.',
  },
  {
    id: 'dean-kelly-2003',
    groups: ['signos'],
    role: 'evidencia',
    kind: 'revisao',
    authors: ['Dean, G.', 'Kelly, I. W.'],
    year: 2003,
    title: 'Is astrology relevant to consciousness and psi?',
    where: 'Journal of Consciousness Studies, 10(6–7), 175–198',
    key: true,
    note: 'Em mais de 40 estudos controlados, astrólogos não acertaram acima do acaso; pessoas nascidas com minutos de diferença não se pareciam como a astrologia prevê.',
  },
  {
    id: 'hartmann-2006',
    groups: ['signos'],
    role: 'evidencia',
    kind: 'artigo',
    authors: ['Hartmann, P.', 'Reuter, M.', 'Nyborg, H.'],
    year: 2006,
    title: 'The relationship between date of birth and individual differences in personality and general intelligence: A large-scale study',
    where: 'Personality and Individual Differences, 40(7), 1349–1362',
    doi: '10.1016/j.paid.2005.11.017',
    key: true,
    note: 'Data de nascimento não se relacionou com traços de personalidade nem com inteligência.',
  },
];

// ------------------------------------------------------------ Utilitários

export function surnames(f: Fonte): string[] {
  return f.authors.map((a) => a.split(',')[0].trim());
}

/** Citação curta no estilo APA: "Goldberg (1992)", "McCrae & Costa (1989)", "Hook et al. (2021)". */
export function shortCite(f: Fonte): string {
  const s = surnames(f);
  const who = f.short ?? (s.length === 1 ? s[0] : s.length === 2 ? `${s[0]} & ${s[1]}` : `${s[0]} et al.`);
  const year = f.originalYear ? `${f.originalYear}/${f.year}` : String(f.year);
  return `${who} (${year})`;
}

/** Lista de autores no estilo APA. */
export function authorList(f: Fonte): string {
  const a = f.authors;
  const list = a.length === 1 ? a[0] : `${a.slice(0, -1).join(', ')}, & ${a[a.length - 1]}`;
  return f.editors ? `${list} (Orgs.)` : list;
}

export function doiUrl(doi: string): string {
  return `https://doi.org/${encodeURI(doi)}`;
}

const BY_ID = new Map(FONTES.map((f) => [f.id, f]));

/** Fontes de uma parte da ficha, na ordem em que ela cita. */
export function fontesDaParte(s: Section): Fonte[] {
  return (s.fontes ?? []).map((id) => BY_ID.get(id)).filter((f): f is Fonte => Boolean(f));
}

/** Origens de uma parte da ficha, sem repetir. */
export function sectionOrigens(s: Section): Origem[] {
  const found = new Set<Origem>(fontesDaParte(s).map(origemOf));
  if (s.deducao) found.add('deducao');
  return ORIGEM_ORDER.filter((o) => found.has(o));
}

const byEvidence = (a: Fonte, b: Fonte) => KIND_INFO[a.kind].rank - KIND_INFO[b.kind].rank || a.year - b.year;

/** Fontes listadas num grupo (as que têm o grupo como principal), em ordem de força da evidência. */
export function fontesListadasEm(group: FonteGroup): Fonte[] {
  return FONTES.filter((f) => f.groups[0] === group).sort(byEvidence);
}

/** Fontes de outros grupos que também se aplicam a este. */
export function fontesTambemEm(group: FonteGroup): Fonte[] {
  return FONTES.filter((f) => f.groups[0] !== group && f.groups.includes(group)).sort(byEvidence);
}

/** Fontes principais de um sistema, para as fichas: evidência primeiro. */
export function fontesPrincipais(system: SystemId): Fonte[] {
  return FONTES.filter((f) => f.key && f.groups.includes(system)).sort(
    (a, b) => (a.role === 'evidencia' ? 0 : 1) - (b.role === 'evidencia' ? 0 : 1) || byEvidence(a, b),
  );
}
