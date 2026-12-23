// MBTI pela teoria: ordem das funções e o equivalente na Sociônica. O site não tem mais teste de MBTI.

/** Pilha de funções no modelo Grant/Beebe (dominante, auxiliar, terciária, inferior). */
export function functionStack(type: string): string[] {
  const t = type.toUpperCase();
  if (!/^[EI][SN][TF][JP]$/.test(t)) return [];
  const [ei, sn, tf, jp] = t.split('');
  // Em tipos J a função de julgamento é extrovertida; em tipos P, a de percepção.
  const judgingAttitude = jp === 'J' ? 'e' : 'i';
  const perceivingAttitude = jp === 'J' ? 'i' : 'e';
  const judging = tf + judgingAttitude;
  const perceiving = sn + perceivingAttitude;
  const dominantIsExtraverted = ei === 'E';
  const dom = dominantIsExtraverted
    ? judgingAttitude === 'e'
      ? judging
      : perceiving
    : judgingAttitude === 'i'
      ? judging
      : perceiving;
  const aux = dom === judging ? perceiving : judging;
  const FLIP: Record<string, string> = { S: 'N', N: 'S', T: 'F', F: 'T' };
  const flipLetter = (f: string) => FLIP[f[0]];
  const flipAtt = (f: string) => (f[1] === 'e' ? 'i' : 'e');
  const tert = flipLetter(aux) + dom[1];
  const inf = flipLetter(dom) + flipAtt(dom);
  return [dom, aux, tert, inf];
}

/** Correspondência com a Sociônica pela ordem das funções (base = dominante, criativa = auxiliar). */
export const SOCIONICS_BY_MBTI: Record<string, string> = {
  ENTP: 'ILE',
  ISFJ: 'SEI',
  ESFJ: 'ESE',
  INTP: 'LII',
  ENFJ: 'EIE',
  ISTP: 'LSI',
  ESTP: 'SLE',
  INFJ: 'IEI',
  ESFP: 'SEE',
  INTJ: 'ILI',
  ENTJ: 'LIE',
  ISFP: 'ESI',
  ESTJ: 'LSE',
  INFP: 'EII',
  ENFP: 'IEE',
  ISTJ: 'SLI',
};

/** Sigla do MBTI digitada na busca do acervo e o tipo equivalente. "INTj", com a última letra minúscula, é da Sociônica. */
export function equivalentForSearch(query: string): { mbti: string; socionics: string } | null {
  const q = query.trim();
  if (/^[A-Z]{3}[jp]$/.test(q)) return null;
  const socionics = SOCIONICS_BY_MBTI[q.toUpperCase()];
  return socionics ? { mbti: q.toUpperCase(), socionics } : null;
}
