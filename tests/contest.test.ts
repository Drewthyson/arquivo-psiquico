import { describe, expect, it } from 'vitest';
import {
  choiceBase,
  choiceTopsOf,
  contestPayload,
  composeChoice,
  CONTEST_PARTS,
  contestLeituras,
  isContestModule,
  isContestPart,
  MAX_REASON,
  MAX_TOWARD,
  naturalPick,
  neighborsForPart,
  officialCode,
  otherOptions,
  partItems,
  partValue,
  previewResult,
  revisedCount,
  sanitizeContestFields,
  shareChoices,
  towardItems,
  withChoice,
  withoutChoice,
  withRevision,
} from '../src/lib/contest';
import { declaredOptions } from '../src/lib/declared';
import { ENNEA_QUESTIONS } from '../src/lib/data/questions/eneagrama';
import { SOCIO_QUESTIONS } from '../src/lib/data/questions/socionics';
import { getItems } from '../src/lib/modules';
import type { Leitura } from '../src/lib/leituras';
import { AP_QUESTIONS } from '../src/lib/data/questions/ap';
import { AP_VLEF, ENNEA_SP8, idealAnswers, SOCIO_LSI, T0, T1 } from './contest-fixtures';

const ids = SOCIO_QUESTIONS.map((q) => q.id);
/** Todas as respostas passam a seguir outro tipo. */
const allToSle = idealAnswers('SLE');

describe('contestação: partes e códigos', () => {
  it('partes por módulo', () => {
    expect(CONTEST_PARTS.socionics).toEqual(['tipo']);
    expect(CONTEST_PARTS.eneagrama).toEqual(['tipo', 'instinto']);
    expect(CONTEST_PARTS.ap).toEqual(['ordem']);
    expect(MAX_TOWARD).toBe(6);
    expect(MAX_REASON).toBe(200);
    expect(isContestModule('socionics')).toBe(true);
    expect(isContestModule('bigfive')).toBe(false);
    expect(isContestModule(3)).toBe(false);
    expect(isContestPart('eneagrama', 'ordem')).toBe(false);
    expect(isContestPart('eneagrama', 'tipo')).toBe(true);
    expect(isContestPart('socionics', 'tipo')).toBe(true);
  });

  it('fixtures chegam nos tipos esperados', () => {
    expect(officialCode(SOCIO_LSI)).toBe('LSI');
    expect(officialCode(ENNEA_SP8)).toBe('sp8');
    expect(officialCode(AP_VLEF)).toBe('VLEF');
  });

  it('partValue: tipo, instinto e ordem com a chance', () => {
    expect(partValue(SOCIO_LSI, 'tipo').label).toBe('LSI');
    expect(partValue(SOCIO_LSI, 'tipo').p).toBeGreaterThan(0.5);
    expect(partValue(ENNEA_SP8, 'tipo').label).toBe('Tipo 8');
    expect(partValue(ENNEA_SP8, 'instinto').label).toBe('sp');
    expect(partValue(AP_VLEF, 'ordem').label).toBe('VLEF');
  });
});

describe('contestação: respostas que empurraram', () => {
  it('partItems devolve o grupo inteiro na ordem do questionário', () => {
    expect(partItems(SOCIO_LSI, 'tipo').map((i) => i.id)).toEqual(
      getItems('socionics').map((i) => i.id),
    );
    expect(partItems(ENNEA_SP8, 'tipo')).toHaveLength(36);
    expect(partItems(ENNEA_SP8, 'instinto')).toHaveLength(12);
    expect(partItems(AP_VLEF, 'ordem')).toHaveLength(48);
  });

  it('towardItems da Sociônica: respostas que aproximam do tipo, no máximo 6, maior peso primeiro', () => {
    const t = towardItems(SOCIO_LSI, 'tipo');
    expect(t.length).toBeLessThanOrEqual(6);
    expect(t.length).toBeGreaterThan(0);
    expect(t.map((i) => i.weight)).toEqual([...t.map((i) => i.weight)].sort((a, b) => b - a));
    expect(t.every((i) => i.weight > 0)).toBe(true);
    // As mais pesadas são as dadas com certeza.
    expect([0, 3]).toContain(t[0].answer);
  });

  it('towardItems respeita o parâmetro max', () => {
    expect(towardItems(SOCIO_LSI, 'tipo', 2)).toHaveLength(2);
  });

  const enneaPair = (id: string) => {
    const q = ENNEA_QUESTIONS.find((x) => x.id === id)!;
    return [q.a.target, q.b.target];
  };

  it('towardItems do Eneagrama tipo: só pares em que o 8 ganhou, dos dois lados', () => {
    const t = towardItems(ENNEA_SP8, 'tipo');
    expect(t).toHaveLength(6);
    expect(t.every((i) => enneaPair(i.id).includes(8) && i.weight === 2)).toBe(true);
    expect(new Set(t.map((i) => i.answer))).toEqual(new Set([0, 4]));
    // Os outros 28 pares não empurram para o 8, e um par perdido por ele pesa contra.
    expect(partItems(ENNEA_SP8, 'tipo').filter((i) => i.weight === 0)).toHaveLength(28);
    const lost = previewResult(ENNEA_SP8, { t89: 3 });
    expect(partItems(lost, 'tipo').find((i) => i.id === 't89')!.weight).toBe(-1);
  });

  it('towardItems do Eneagrama instinto só usa pares de instinto', () => {
    const t = towardItems(ENNEA_SP8, 'instinto');
    expect(t).toHaveLength(6);
    expect(t.every((i) => enneaPair(i.id).includes('sp') && i.weight === 2)).toBe(true);
  });

  it('towardItems da Psicosofia: todos coincidem com a ordem oficial', () => {
    const t = towardItems(AP_VLEF, 'ordem');
    expect(t).toHaveLength(6);
    expect(t.every((i) => i.weight === 2)).toBe(true);
    for (const i of t) {
      const q = AP_QUESTIONS.find((x) => x.id === i.id)!;
      expect([q.a.target, q.b.target]).toContain('VLEF'[q.pos - 1]);
    }
    expect(t[0].options.map((o) => o.value)).toEqual([0, 1, 2, 3, 4]);
  });

  it('rótulos das opções: os pares mostram a frase, e “Não sei” fica sem frase', () => {
    const bip = partItems(SOCIO_LSI, 'tipo')[0];
    expect(bip.kind).toBe('bipolar');
    expect(bip.options.map((o) => o.value)).toEqual([0, 1, 2, 3]);
    expect(bip.options[0].label.startsWith('Com certeza')).toBe(true);
    const pair = partItems(ENNEA_SP8, 'tipo')[0];
    expect(pair.kind).toBe('pair');
    expect(pair.options.map((o) => o.value)).toEqual([0, 1, 2, 3, 4]);
    expect(pair.options[0].label).toMatch(/^Com certeza: ./);
    expect(pair.options[2].label).toBe('Não sei');
  });

  it('naturalPick', () => {
    expect(naturalPick('bipolar', 2)).toBe(2);
    expect(naturalPick('pair', 4)).toBe(4);
    expect(naturalPick('likert', 4)).toBe(3);
  });
});

describe('contestação: prévia e revisão', () => {
  it('previewResult não muda o original e recalcula', () => {
    const p = previewResult(SOCIO_LSI, allToSle);
    expect(officialCode(p)).toBe('SLE');
    expect(officialCode(SOCIO_LSI)).toBe('LSI');
    expect(p.completedAt).toBe(SOCIO_LSI.completedAt);
    expect(p.times).toEqual(SOCIO_LSI.times);
    expect(p.picks[ids[0]]).toBe(naturalPick('bipolar', allToSle[ids[0]]));
  });

  it('previewResult ignora id desconhecido e valor fora da faixa', () => {
    const p = previewResult(SOCIO_LSI, { nope: 0, [ids[0]]: 9, [ids[1]]: 1.5 });
    expect(p.answers).toEqual(SOCIO_LSI.answers);
  });

  it('revisedCount conta por pergunta', () => {
    expect(revisedCount({ a: 1, b: 2 }, { a: 1, b: 2 })).toBe(0);
    expect(revisedCount({ a: 1, b: 2 }, { a: 3, b: 4 })).toBe(2);
  });

  it('withRevision guarda a primeira resposta e conta; mudar e desmudar volta a 0', () => {
    const first = withRevision(SOCIO_LSI, { [ids[0]]: 0 }, T1).result;
    expect(first.revised).toEqual({ count: 1, at: T1 });
    expect(first.firstAnswers).toEqual(SOCIO_LSI.answers);
    const second = withRevision(first, { [ids[1]]: 0 }, T1).result;
    expect(second.revised?.count).toBe(2);
    expect(second.firstAnswers).toEqual(SOCIO_LSI.answers);
    const back = withRevision(second, {
      [ids[0]]: SOCIO_LSI.answers[ids[0]],
      [ids[1]]: SOCIO_LSI.answers[ids[1]],
    }, T1).result;
    expect(back.revised).toBeUndefined();
    expect(back.firstAnswers).toBeUndefined();
    expect('revised' in back).toBe(false);
  });

  it('withRevision mantém o palpite declarado e a data do teste', () => {
    const r = { ...SOCIO_LSI, declared: 'LII' };
    const out = withRevision(r, { [ids[0]]: 0 }, T1).result;
    expect(out.declared).toBe('LII');
    expect(out.completedAt).toBe(SOCIO_LSI.completedAt);
  });

  it('withRevision derruba escolha que virou o oficial', () => {
    const chosen = withChoice(SOCIO_LSI, 'tipo', 'SLE', '', T0)!;
    const { result, droppedChoice } = withRevision(chosen, allToSle, T1);
    expect(droppedChoice).toBe(true);
    expect(result.choice).toBeUndefined();
    expect(result.revised?.count).toBeGreaterThan(0);
  });

  it('withRevision mantém escolha que continua diferente do oficial', () => {
    const chosen = withChoice(SOCIO_LSI, 'tipo', 'LII', '', T0)!;
    const { result, droppedChoice } = withRevision(chosen, { [ids[0]]: 2 }, T1);
    expect(droppedChoice).toBe(false);
    expect(result.choice?.code).toBe('LII');
  });
});

describe('contestação: escolha', () => {
  it('composeChoice no Eneagrama: sp8 → 7 → sx', () => {
    const a = composeChoice('eneagrama', 'tipo', 'sp8', '7');
    expect(a).toBe('sp7');
    expect(composeChoice('eneagrama', 'instinto', a, 'sx')).toBe('sx7');
    expect(composeChoice('eneagrama', 'instinto', 'sp8', 'so')).toBe('so8');
    expect(composeChoice('socionics', 'tipo', 'LSI', 'SLE')).toBe('SLE');
    expect(composeChoice('ap', 'ordem', 'VLEF', 'LVEF')).toBe('LVEF');
  });

  it('choiceBase usa a escolha se houver, senão o oficial', () => {
    expect(choiceBase(ENNEA_SP8)).toBe('sp8');
    const r = withChoice(ENNEA_SP8, 'tipo', 'sp7', '', T0)!;
    expect(choiceBase(r)).toBe('sp7');
  });

  it('withChoice recusa código inválido, parte inválida e igual ao oficial', () => {
    expect(withChoice(SOCIO_LSI, 'tipo', 'XXXX', '', T0)).toBeNull();
    expect(withChoice(SOCIO_LSI, 'ordem', 'LII', '', T0)).toBeNull();
    expect(withChoice(SOCIO_LSI, 'tipo', 'LSI', '', T0)).toBeNull();
    expect(withChoice(SOCIO_LSI, 'tipo', 'ISTP', '', T0)).toBeNull(); // sigla do MBTI não vale
    expect(withChoice(ENNEA_SP8, 'tipo', '7', '', T0)).toBeNull(); // só códigos completos
    expect(withChoice(ENNEA_SP8, 'tipo', 'sp8', '', T0)).toBeNull();
  });

  it('withChoice grava parte, código e data; não muda o original', () => {
    const r = withChoice(SOCIO_LSI, 'tipo', 'SLE', ' porque sim ', T0)!;
    expect(r.choice).toEqual({ part: 'tipo', code: 'SLE', reason: 'porque sim', at: T0 });
    expect(SOCIO_LSI.choice).toBeUndefined();
    expect(withChoice(SOCIO_LSI, 'tipo', 'SLE', '   ', T0)!.choice).toEqual({ part: 'tipo', code: 'SLE', at: T0 });
  });

  it('motivo limpo e cortado em 200', () => {
    expect(withChoice(SOCIO_LSI, 'tipo', 'LII', 'a\u0007'.repeat(300), T0)!.choice!.reason!.length).toBe(200);
  });

  it('withoutChoice remove só a escolha', () => {
    const r = withChoice(SOCIO_LSI, 'tipo', 'LII', '', T0)!;
    const out = withoutChoice(r);
    expect(out.choice).toBeUndefined();
    expect('choice' in out).toBe(false);
    expect(out.answers).toEqual(SOCIO_LSI.answers);
  });

  it('vizinhos da Sociônica: os 3 mais prováveis depois do oficial', () => {
    const n = neighborsForPart(SOCIO_LSI, 'tipo');
    expect(n.map((x) => x.code)).toEqual(SOCIO_LSI.summary.ranking.slice(1, 4).map((x) => x.code));
    expect(n.map((x) => x.p)).toEqual([...n.map((x) => x.p)].sort((a, b) => b - a));
  });

  it('vizinhos do Eneagrama: tipo compõe com o instinto da base, instinto com o tipo da base', () => {
    const t = neighborsForPart(ENNEA_SP8, 'tipo');
    expect(t).toHaveLength(3);
    expect(t.every((x) => x.code.startsWith('sp') && x.code !== 'sp8')).toBe(true);
    const i = neighborsForPart(ENNEA_SP8, 'instinto');
    expect(i.map((x) => x.code).sort()).toEqual(['so8', 'sx8']);
    const chosen = withChoice(ENNEA_SP8, 'tipo', 'sp7', '', T0)!;
    expect(neighborsForPart(chosen, 'instinto').map((x) => x.code).sort()).toEqual(['so7', 'sx7']);
  });

  it('vizinhos da Psicosofia: ranking sem o primeiro', () => {
    const n = neighborsForPart(AP_VLEF, 'ordem');
    expect(n).toHaveLength(3);
    expect(n.some((x) => x.code === 'VLEF')).toBe(false);
  });

  it('otherOptions: Sociônica e AP sem o oficial', () => {
    expect(otherOptions(SOCIO_LSI, 'tipo')).not.toContain('LSI');
    expect(otherOptions(SOCIO_LSI, 'tipo')).toHaveLength(15);
    expect(otherOptions(AP_VLEF, 'ordem')).toHaveLength(23);
  });

  it('otherOptions do Eneagrama: tipo muda só o número, instinto só o instinto', () => {
    const t = otherOptions(ENNEA_SP8, 'tipo');
    expect(t).toHaveLength(8);
    expect(t.every((c) => c.startsWith('sp') && c !== 'sp8')).toBe(true);
    const i = otherOptions(ENNEA_SP8, 'instinto');
    expect(i.sort()).toEqual(['so8', 'sx8']);
    const chosen = withChoice(ENNEA_SP8, 'tipo', 'sx7', '', T0)!;
    const t2 = otherOptions(chosen, 'tipo');
    expect(t2).toHaveLength(8);
    expect(t2.every((c) => c.startsWith('sx'))).toBe(true);
    expect(t2).not.toContain('sx7');
    expect(t2).toContain('sx8');
    const i2 = otherOptions(chosen, 'instinto');
    expect(i2.sort()).toEqual(['so7', 'sp7']);
  });

  it('vizinhos do Eneagrama: com escolha de outro instinto, o tipo oficial volta a ser alcançável', () => {
    const chosen = withChoice(ENNEA_SP8, 'instinto', 'sx8', '', T0)!;
    const codes = neighborsForPart(chosen, 'tipo').map((x) => x.code);
    expect(codes.every((c) => c.startsWith('sx'))).toBe(true);
    expect(codes).toContain('sx8');
  });

  it('choiceTopsOf: pula o módulo cuja escolha não muda as leituras', () => {
    expect(choiceTopsOf({ socionics: SOCIO_LSI, eneagrama: ENNEA_SP8 })).toBeNull();
    const sameType = withChoice(ENNEA_SP8, 'instinto', 'sx8', '', T0)!;
    expect(choiceTopsOf({ eneagrama: sameType })).toBeNull();
    // A Sociônica entra nas leituras pelo equivalente do MBTI.
    const socionics = withChoice(SOCIO_LSI, 'tipo', 'SLI', '', T0)!;
    expect(choiceTopsOf({ socionics, eneagrama: ENNEA_SP8 })).toEqual({ system: 'mbti', code: 'ISTJ' });
    // instinto igual ao oficial no tipo: tenta o próximo módulo com escolha
    const ap = withChoice(AP_VLEF, 'ordem', 'VLFE', '', T0)!;
    expect(choiceTopsOf({ eneagrama: sameType, ap })).toEqual({ system: 'ap', code: 'VLFE' });
    const other = withChoice(ENNEA_SP8, 'tipo', 'sp7', '', T0)!;
    expect(choiceTopsOf({ eneagrama: other })).toEqual({ system: 'eneagrama', code: '7' });
  });

  it('contestPayload: só 5 chaves, nunca o motivo', () => {
    const r = withChoice(SOCIO_LSI, 'tipo', 'SLE', 'segredo', T0)!;
    const p = contestPayload(r, 'tipo', 'SLE');
    expect(Object.keys(p).sort()).toEqual(['chosen', 'module', 'official', 'part', 'revised']);
    expect(p).toEqual({ module: 'socionics', part: 'tipo', official: 'LSI', chosen: 'SLE', revised: 0 });
    expect(JSON.stringify(p)).not.toContain('segredo');
  });
});

describe('contestação: validação e link', () => {
  it('sanitizeContestFields descarta campos ruins sem lançar', () => {
    expect(sanitizeContestFields('socionics', { choice: { part: 'tipo', code: 'ZZZZ', at: T0 } } as never, SOCIO_LSI.answers)).toEqual({});
    expect(sanitizeContestFields('socionics', { revised: { count: -1, at: T0 } } as never, SOCIO_LSI.answers)).toEqual({});
    expect(sanitizeContestFields('bigfive', { choice: { part: 'tipo', code: 'LII', at: T0 } } as never, {})).toEqual({});
  });

  it('sanitizeContestFields: parte errada, código igual ao oficial e motivo longo caem', () => {
    const a = SOCIO_LSI.answers;
    expect(sanitizeContestFields('socionics', { choice: { part: 'ordem', code: 'LII', at: T0 } } as never, a)).toEqual({});
    expect(sanitizeContestFields('socionics', { choice: { part: 'tipo', code: 'LSI', at: T0 } } as never, a)).toEqual({});
    expect(
      sanitizeContestFields('socionics', { choice: { part: 'tipo', code: 'SLE', at: T0, reason: 'x'.repeat(201) } } as never, a),
    ).toEqual({});
    expect(sanitizeContestFields('socionics', { choice: 'lixo' } as never, a)).toEqual({});
    expect(sanitizeContestFields('socionics', null as never, a)).toEqual({});
  });

  it('sanitizeContestFields mantém campos válidos', () => {
    const a = SOCIO_LSI.answers;
    const revised = withRevision(SOCIO_LSI, { [ids[0]]: 0 }, T1).result;
    const raw = withChoice(revised, 'tipo', 'LII', 'motivo', T0)!;
    const out = sanitizeContestFields('socionics', raw, revised.answers);
    expect(out.revised).toEqual({ count: 1, at: T1 });
    expect(out.firstAnswers).toEqual(a);
    expect(out.choice).toEqual({ part: 'tipo', code: 'LII', reason: 'motivo', at: T0 });
  });

  it('sanitizeContestFields: revisão com contagem fora da faixa ou firstAnswers incompleto', () => {
    const a = SOCIO_LSI.answers;
    expect(sanitizeContestFields('socionics', { revised: { count: 49, at: T0 }, firstAnswers: a } as never, a)).toEqual({});
    expect(sanitizeContestFields('socionics', { revised: { count: 1.5, at: T0 }, firstAnswers: a } as never, a)).toEqual({});
    expect(sanitizeContestFields('socionics', { revised: { count: 1, at: 'ontem' }, firstAnswers: a } as never, a)).toEqual({});
    const out = sanitizeContestFields('socionics', { revised: { count: 1, at: T0 }, firstAnswers: { [ids[0]]: 1 } } as never, a);
    expect(out.revised).toBeUndefined();
    expect(out.firstAnswers).toBeUndefined();
    // firstAnswers sem revised não fica
    expect(sanitizeContestFields('socionics', { firstAnswers: a } as never, a)).toEqual({});
  });

  it('sanitizeContestFields: revised cai junto com firstAnswers inválido ou ausente', () => {
    const a = SOCIO_LSI.answers;
    expect(sanitizeContestFields('socionics', { revised: { count: 1, at: T0 }, firstAnswers: { [ids[0]]: 1 } } as never, a)).toEqual({});
    expect(sanitizeContestFields('socionics', { revised: { count: 1, at: T0 } } as never, a)).toEqual({});
  });

  it('shareChoices nunca leva o motivo', () => {
    const r = withChoice(SOCIO_LSI, 'tipo', 'LII', 'segredo', T0)!;
    expect(JSON.stringify(shareChoices({ socionics: r }))).not.toContain('segredo');
    expect(shareChoices({ socionics: r })).toEqual({ socionics: { revised: 0, choice: { part: 'tipo', code: 'LII' } } });
    expect(shareChoices({ socionics: SOCIO_LSI })).toEqual({});
  });

  it('shareChoices leva só a contagem quando há revisão sem escolha', () => {
    const r = withRevision(SOCIO_LSI, { [ids[0]]: 0 }, T1).result;
    expect(shareChoices({ socionics: r, ap: AP_VLEF })).toEqual({ socionics: { revised: 1, choice: null } });
  });
});

describe('contestação: leituras do último recurso', () => {
  const base: Omit<Leitura, 'id' | 'a'> = {
    kind: 'tensao',
    b: { system: 'eneagrama', types: [8] },
    titulo: 'Teste',
    porque: 'Teste.',
    deducao: true,
    fontes: [],
  };
  const both: Leitura = { ...base, id: 'istp-intp-8', a: { system: 'mbti', codes: ['ISTP', 'INTP'] } };
  const estp: Leitura = { ...base, id: 'estp-8', a: { system: 'mbti', codes: ['ESTP'] } };
  const enfj: Leitura = { ...base, id: 'enfj-8', a: { system: 'mbti', codes: ['ENFJ'] } };
  const results = { socionics: SOCIO_LSI, eneagrama: ENNEA_SP8 };
  const neighbors = [
    { code: 'LII', p: 0.2 },
    { code: 'SLE', p: 0.1 },
  ];

  it('une oficial e vizinhos sem repetir', () => {
    const got = contestLeituras(results, 'socionics', neighbors, [both, estp, enfj]);
    expect(got.map((l) => l.id)).toEqual(['istp-intp-8', 'estp-8']);
  });

  it('no Eneagrama troca só o dígito do tipo', () => {
    const nine: Leitura = { ...base, id: 'istp-9', a: { system: 'mbti', codes: ['ISTP'] }, b: { system: 'eneagrama', types: [9] } };
    const got = contestLeituras(results, 'eneagrama', [{ code: 'sp9', p: 0.1 }], [both, nine]);
    expect(got.map((l) => l.id)).toEqual(['istp-intp-8', 'istp-9']);
  });
});
