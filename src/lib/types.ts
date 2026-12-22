// Tipos compartilhados entre conteúdo, motor de pontuação, páginas e API.

export type ModuleId = 'mbti' | 'bigfive' | 'eneagrama' | 'ap';

export type SystemId =
  | 'mbti'
  | 'funcoes'
  | 'eneagrama'
  | 'instintos'
  | 'bigfive'
  | 'ap'
  | 'socionics'
  | 'signos';

/**
 * Nível de evidência de cada sistema (o "selo" de cada ficha), do mais ao menos sustentado:
 * A consolidada · B parcial · C limitada · D sem validação · E testado e não confirmado.
 */
export type Basis = 'consolidada' | 'parcial' | 'limitada' | 'sem-validacao' | 'refutada';

// ---------------------------------------------------------------- Fichas

export interface Section {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface Fact {
  label: string;
  value: string;
}

export interface Ficha {
  slug: string;
  system: SystemId;
  /** Código curto exibido em destaque: INTJ, Ni, Tipo 3, O, VLFE, ILI, Áries… */
  code: string;
  title: string;
  tagline: string;
  /** 1–2 frases usadas nos cartões do acervo. */
  summary: string;
  facts?: Fact[];
  sections: Section[];
  /** Slugs de fichas relacionadas (validados nos testes). */
  related?: string[];
}

// ---------------------------------------------------------------- Perguntas

export type MbtiAxis = 'EI' | 'SN' | 'TF' | 'JP';

/** Escolha entre duas frases. `a` é o polo da 1ª letra do eixo (E, S, T, J). */
export interface MbtiQuestion {
  id: string;
  axis: MbtiAxis;
  prompt: string;
  a: string;
  b: string;
}

/** Elementos de informação da Sociônica. */
export type SocioElement = 'Ne' | 'Ni' | 'Se' | 'Si' | 'Te' | 'Ti' | 'Fe' | 'Fi';

/** Metade do teste: o que sai fácil (força) ou o que pesa mais (valor). */
export type SocioHalf = 'forca' | 'valor';

/** Escolha entre duas frases, cada uma de um elemento. */
export interface SocioQuestion {
  id: string;
  half: SocioHalf;
  prompt: string;
  a: { el: SocioElement; text: string };
  b: { el: SocioElement; text: string };
}

export type BigFiveFactor = 'O' | 'C' | 'E' | 'A' | 'N';

export interface BigFiveQuestion {
  id: string;
  factor: BigFiveFactor;
  text: string;
  /** +1 = item direto, -1 = item invertido. */
  key: 1 | -1;
}

export type EnneaType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Instinct = 'sp' | 'so' | 'sx';

export interface EnneaQuestion {
  id: string;
  /** Tipo (1–9) ou instinto (sp/so/sx) que o item mede. */
  target: EnneaType | Instinct;
  text: string;
}

export type ApAspect = 'V' | 'L' | 'E' | 'F';

/** Cada opção corresponde a uma posição (1ª a 4ª) do aspecto. */
export interface ApQuestion {
  id: string;
  aspect: ApAspect;
  prompt: string;
  /** options[0] = 1ª posição … options[3] = 4ª posição */
  options: [string, string, string, string];
}

// ---------------------------------------------------------------- Questionário genérico

export type QuizItem =
  | { kind: 'bipolar'; id: string; prompt: string; a: string; b: string }
  | { kind: 'likert'; id: string; text: string; part?: string }
  | { kind: 'choice'; id: string; prompt: string; options: { value: number; text: string }[] };

export type Answers = Record<string, number>;

// ---------------------------------------------------------------- Contestação

export type ContestModule = 'mbti' | 'eneagrama' | 'ap';
export type ContestPart = 'EI' | 'SN' | 'TF' | 'JP' | 'tipo' | 'instinto' | 'ordem';

// ---------------------------------------------------------------- Qualidade das respostas

export type FlagLevel = 'info' | 'atencao' | 'grave';

export interface QualityFlag {
  code: string;
  level: FlagLevel;
  message: string;
}

export interface QualityReport {
  level: 'ok' | 'atencao' | 'baixa';
  flags: QualityFlag[];
  medianMs: number | null;
}

// ---------------------------------------------------------------- Resultados

export type Verdict = 'claro' | 'provavel' | 'inconclusivo';

export interface Ranked {
  code: string;
  p: number;
}

export interface MbtiAxisResult {
  axis: MbtiAxis;
  first: string;
  second: string;
  /** Média de -1,5 (2ª letra) a +1,5 (1ª letra). */
  mean: number;
  sd: number;
  n: number;
  /** Probabilidade de a preferência estar do lado da 1ª letra. */
  pFirst: number;
  letter: string;
  /** Probabilidade da letra escolhida (≥ 0,5). */
  prob: number;
  clarity: 'indefinida' | 'leve' | 'moderada' | 'clara';
}

export interface MbtiSummary {
  axes: MbtiAxisResult[];
  ranking: Ranked[];
  top: string;
  topP: number;
  /** Tipo com "x" nos eixos indefinidos, ex.: INxJ. */
  display: string;
  verdict: Verdict;
}

/** Atração média de cada pergunta (a favor da frase A), descontada das respostas. */
export interface SocioCalibration {
  /** Pessoas na amostra. */
  n: number;
  offsets: Record<string, number>;
}

export interface SocionicsSummary {
  /** Os 16 tipos, do mais ao menos provável. */
  ranking: Ranked[];
  top: string;
  topP: number;
  verdict: Verdict;
  /** Média das respostas de cada elemento, de -1,5 a +1,5, nas duas metades. */
  elements: Record<SocioElement, { strength: number; value: number }>;
  /** Desconto usado neste cálculo; null = ainda sem calibração. */
  calibration: SocioCalibration | null;
}

export interface FactorResult {
  factor: BigFiveFactor;
  /** Média de 1 a 5. */
  mean: number;
  sd: number;
  n: number;
  /** Intervalo de 95% para a média (1 a 5). */
  ci: [number, number];
  /** Posição na escala de 0 a 100 (não é percentil). */
  pct: number;
  ciPct: [number, number];
  /** Onde o intervalo fica em relação ao meio da escala (3). */
  side: 'abaixo' | 'meio' | 'acima';
}

export interface BigFiveSummary {
  factors: FactorResult[];
  /** Tendência a concordar (+) ou discordar (−) de tudo, de −2 a +2. */
  acquiescence: number;
}

export interface EnneaTypeResult {
  type: EnneaType;
  mean: number;
  sd: number;
  p: number;
}

export interface InstinctResult {
  inst: Instinct;
  mean: number;
  p: number;
}

export interface EnneaSummary {
  types: EnneaTypeResult[];
  top: EnneaType;
  topP: number;
  verdict: Verdict;
  wing: { type: EnneaType; p: number } | null;
  instincts: InstinctResult[];
  stacks: { order: Instinct[]; p: number }[];
  subtype: { code: string; p: number };
  /** Desvio-padrão de todas as respostas (pouca variação = pouca diferenciação). */
  spread: number;
}

export interface ApSummary {
  ranking: Ranked[];
  top: string;
  topP: number;
  verdict: Verdict;
  /** Quantas vezes cada posição (1ª–4ª) foi escolhida em cada aspecto. */
  counts: Record<ApAspect, [number, number, number, number]>;
  /** Fração de escolhas nas posições 1 e 2 (autoimagem favorável). */
  desirability: number;
}

export interface SummaryByModule {
  mbti: MbtiSummary;
  bigfive: BigFiveSummary;
  eneagrama: EnneaSummary;
  ap: ApSummary;
}

export interface ModuleResult<M extends ModuleId = ModuleId> {
  module: M;
  version: string;
  completedAt: string;
  summary: SummaryByModule[M];
  quality: QualityReport;
}

/** Resultado guardado no navegador: inclui respostas para recalcular e compartilhar. */
export interface StoredResult<M extends ModuleId = ModuleId> extends ModuleResult<M> {
  answers: Answers;
  picks: Record<string, number>;
  times: Record<string, number>;
  /**
   * Palpite de tipo declarado antes de ver o resultado (só comparação, nunca pontua).
   * Ausente = não foi perguntado; null = "Não sei".
   */
  declared?: string | null;
  /** Revisão de respostas: quantas perguntas mudaram em relação ao teste original. */
  revised?: { count: number; at: string };
  /** Respostas do teste original, guardadas quando há revisão. */
  firstAnswers?: Answers;
  /** Tipo que a pessoa marcou como último recurso; o resultado oficial continua visível. */
  choice?: { part: ContestPart; code: string; reason?: string; at: string };
}

export type ResultsMap = { [M in ModuleId]?: StoredResult<M> };
export type SharedModules = { [M in ModuleId]?: ModuleResult<M> };

export interface Norms {
  n: number;
  factors: Partial<Record<BigFiveFactor, { mean: number; sd: number }>>;
}
