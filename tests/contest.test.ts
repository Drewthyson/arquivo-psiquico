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
import { MBTI_QUESTIONS } from '../src/lib/data/questions/mbti';
import { getItems } from '../src/lib/modules';
import type { Leitura } from '../src/lib/leituras';
import { AP_VLEF, ENNEA_SP8, MBTI_ISTP, T0, T1 } from './contest-fixtures';

const eiIds = MBTI_QUESTIONS.filter((q) => q.axis === 'EI').map((q) => q.id);
const allEiToE = Object.fromEntries(eiIds.map((id) => [id, 0]));

describe('contestação: partes e códigos', () => {
  it('partes por módulo', () => {
    expect(CONTEST_PARTS.mbti).toEqual(['EI', 'SN', 'TF', 'JP']);
    expect(CONTEST_PARTS.eneagrama).toEqual(['tipo', 'instinto']);
    expect(CONTEST_PARTS.ap).toEqual(['ordem']);
    expect(MAX_TOWARD).toBe(6);
    expect(MAX_REASON).toBe(200);
    expect(isContestModule('mbti')).toBe(true);
    expect(isContestModule('bigfive')).toBe(false);
    expect(isContestModule(3)).toBe(false);
    expect(isContestPart('eneagrama', 'EI')).toBe(false);
    expect(isContestPart('eneagrama', 'tipo')).toBe(true);
    expect(isContestPart('mbti', 'EI')).toBe(true);
  });

  it('fixtures chegam nos tipos esperados', () => {
    expect(officialCode(MBTI_ISTP)).toBe('ISTP');
    expect(officialCode(ENNEA_SP8)).toBe('sp8');
    expect(officialCode(AP_VLEF)).toBe('VLEF');
  });

  it('partValue: letra, tipo, instinto e ordem com a chance', () => {
    expect(partValue(MBTI_ISTP, 'EI').label).toBe('I');
    expect(partValue(MBTI_ISTP, 'EI').p).toBeGreaterThan(0.5);
    expect(partValue(ENNEA_SP8, 'tipo').label).toBe('Tipo 8');
    expect(partValue(ENNEA_SP8, 'instinto').label).toBe('sp');
    expect(partValue(AP_VLEF, 'ordem').label).toBe('VLEF');
  });
});

describe('contestação: respostas que empurraram', () => {
  it('partItems devolve o grupo inteiro na ordem do questionário', () => {
    expect(partItems(MBTI_ISTP, 'EI').map((i) => i.id)).toEqual(
      getItems('mbti').filter((i) => eiIds.includes(i.id)).map((i) => i.id),
    );
    expect(partItems(ENNEA_SP8, 'tipo')).toHaveLength(36);
    expect(partItems(ENNEA_SP8, 'instinto')).toHaveLength(12);
    expect(partItems(AP_VLEF, 'ordem')).toHaveLength(16);
  });

  it('towardItems: só o eixo, no máximo 6, maior peso primeiro', () => {
    const t = towardItems(MBTI_ISTP, 'EI');
    expect(t.length).toBeLessThanOrEqual(6);
    expect(t.length).toBeGreaterThan(0);
    expect(t.every((i) => MBTI_QUESTIONS.find((q) => q.id === i.id)!.axis === 'EI')).toBe(true);
    expect(t.map((i) => i.weight)).toEqual([...t.map((i) => i.weight)].sort((a, b) => b - a));
    expect(t.every((i) => i.weight > 0)).toBe(true);
    // 3 (com certeza B = I) pesa mais que 2 (mais para B)
    expect(t[0].weight).toBe(1.5);
    expect(t[0].answer).toBe(3);
  });

  it('towardItems respeita o parâmetro max', () => {
    expect(towardItems(MBTI_ISTP, 'EI', 2)).toHaveLength(2);
  });

  it('towardItems do Eneagrama tipo puxa itens do 8 (5) e dos outros (2)', () => {
    const t = towardItems(ENNEA_SP8, 'tipo');
    expect(t).toHaveLength(6);
    const target = (id: string) => ENNEA_QUESTIONS.find((q) => q.id === id)!.target;
    // os 4 itens do tipo 8 (resposta 5, peso 2) vêm antes dos itens de outros tipos (resposta 2, peso 1)
    expect(t.slice(0, 4).every((i) => target(i.id) === 8 && i.answer === 5 && i.weight === 2)).toBe(true);
    expect(t.slice(4).every((i) => target(i.id) !== 8 && i.answer === 2 && i.weight === 1)).toBe(true);
  });

  it('towardItems do Eneagrama instinto só usa itens de instinto', () => {
    const t = towardItems(ENNEA_SP8, 'instinto');
    expect(t.every((i) => typeof ENNEA_QUESTIONS.find((q) => q.id === i.id)!.target === 'string')).toBe(true);
    expect(t[0].weight).toBe(2);
  });

  it('towardItems da Psicosofia: todos coincidem com a ordem oficial', () => {
    const t = towardItems(AP_VLEF, 'ordem');
    expect(t).toHaveLength(6);
    expect(t.every((i) => i.weight === 4)).toBe(true);
    expect(t[0].options.map((o) => o.value)).toEqual([1, 2, 3, 4]);
  });

  it('rótulos das opções: bipolar mostra a frase, likert usa os rótulos do teste', () => {
    const bip = partItems(MBTI_ISTP, 'EI')[0];
    expect(bip.kind).toBe('bipolar');
    expect(bip.options.map((o) => o.value)).toEqual([0, 1, 2, 3]);
    expect(bip.options[0].label.startsWith('Com certeza')).toBe(true);
    const lik = partItems(ENNEA_SP8, 'tipo')[0];
    expect(lik.options.map((o) => o.label)[0]).toBe('Nada a ver comigo');
    expect(lik.options).toHaveLength(5);
  });

  it('naturalPick', () => {
    expect(naturalPick('bipolar', 2)).toBe(2);
    expect(naturalPick('likert', 4)).toBe(3);
    expect(naturalPick('choice', 1)).toBe(0);
  });
});

describe('contestação: prévia e revisão', () => {
  it('previewResult não muda o original e recalcula', () => {
    const edits = Object.fromEntries(partItems(MBTI_ISTP, 'EI').map((i) => [i.id, 0]));
    const p = previewResult(MBTI_ISTP, edits);
    expect(officialCode(p)[0]).toBe('E');
    expect(officialCode(MBTI_ISTP)).toBe('ISTP');
    expect(p.completedAt).toBe(MBTI_ISTP.completedAt);
    expect(p.times).toEqual(MBTI_ISTP.times);
    expect(p.picks[eiIds[0]]).toBe(naturalPick('bipolar', 0));
  });

  it('previewResult ignora id desconhecido e valor fora da faixa', () => {
    const p = previewResult(MBTI_ISTP, { nope: 0, [eiIds[0]]: 9, [eiIds[1]]: 1.5 });
    expect(p.answers).toEqual(MBTI_ISTP.answers);
  });

  it('revisedCount conta por pergunta', () => {
    expect(revisedCount({ a: 1, b: 2 }, { a: 1, b: 2 })).toBe(0);
    expect(revisedCount({ a: 1, b: 2 }, { a: 3, b: 4 })).toBe(2);
  });

  it('withRevision guarda a primeira resposta e conta; mudar e desmudar volta a 0', () => {
    const first = withRevision(MBTI_ISTP, { [eiIds[0]]: 0 }, T1).result;
    expect(first.revised).toEqual({ count: 1, at: T1 });
    expect(first.firstAnswers).toEqual(MBTI_ISTP.answers);
    const second = withRevision(first, { [eiIds[1]]: 0 }, T1).result;
    expect(second.revised?.count).toBe(2);
    expect(second.firstAnswers).toEqual(MBTI_ISTP.answers);
    const back = withRevision(second, {
      [eiIds[0]]: MBTI_ISTP.answers[eiIds[0]],
      [eiIds[1]]: MBTI_ISTP.answers[eiIds[1]],
    }, T1).result;
    expect(back.revised).toBeUndefined();
    expect(back.firstAnswers).toBeUndefined();
    expect('revised' in back).toBe(false);
  });

  it('withRevision mantém o palpite declarado e a data do teste', () => {
    const r = { ...MBTI_ISTP, declared: 'INTP' };
    const out = withRevision(r, { [eiIds[0]]: 0 }, T1).result;
    expect(out.declared).toBe('INTP');
    expect(out.completedAt).toBe(MBTI_ISTP.completedAt);
  });

  it('withRevision derruba escolha que virou o oficial', () => {
    const chosen = withChoice(MBTI_ISTP, 'EI', 'ESTP', '', T0)!;
    const { result, droppedChoice } = withRevision(chosen, allEiToE, T1);
    expect(droppedChoice).toBe(true);
    expect(result.choice).toBeUndefined();
    expect(result.revised?.count).toBeGreaterThan(0);
  });

  it('withRevision mantém escolha que continua diferente do oficial', () => {
    const chosen = withChoice(MBTI_ISTP, 'EI', 'INTP', '', T0)!;
    const { result, droppedChoice } = withRevision(chosen, { [eiIds[0]]: 2 }, T1);
    expect(droppedChoice).toBe(false);
    expect(result.choice?.code).toBe('INTP');
  });
});

describe('contestação: escolha', () => {
  it('composeChoice no Eneagrama: sp8 → 7 → sx', () => {
    const a = composeChoice('eneagrama', 'tipo', 'sp8', '7');
    expect(a).toBe('sp7');
    expect(composeChoice('eneagrama', 'instinto', a, 'sx')).toBe('sx7');
    expect(composeChoice('eneagrama', 'instinto', 'sp8', 'so')).toBe('so8');
    expect(composeChoice('mbti', 'EI', 'ISTP', 'ESTP')).toBe('ESTP');
    expect(composeChoice('ap', 'ordem', 'VLEF', 'LVEF')).toBe('LVEF');
  });

  it('choiceBase usa a escolha se houver, senão o oficial', () => {
    expect(choiceBase(ENNEA_SP8)).toBe('sp8');
    const r = withChoice(ENNEA_SP8, 'tipo', 'sp7', '', T0)!;
    expect(choiceBase(r)).toBe('sp7');
  });

  it('withChoice recusa código inválido, parte inválida e igual ao oficial', () => {
    expect(withChoice(MBTI_ISTP, 'EI', 'XXXX', '', T0)).toBeNull();
    expect(withChoice(MBTI_ISTP, 'tipo', 'INTP', '', T0)).toBeNull();
    expect(withChoice(MBTI_ISTP, 'EI', 'ISTP', '', T0)).toBeNull();
    expect(withChoice(ENNEA_SP8, 'tipo', '7', '', T0)).toBeNull(); // só códigos completos
    expect(withChoice(ENNEA_SP8, 'tipo', 'sp8', '', T0)).toBeNull();
  });

  it('withChoice grava parte, código e data; não muda o original', () => {
    const r = withChoice(MBTI_ISTP, 'EI', 'ESTP', ' porque sim ', T0)!;
    expect(r.choice).toEqual({ part: 'EI', code: 'ESTP', reason: 'porque sim', at: T0 });
    expect(MBTI_ISTP.choice).toBeUndefined();
    expect(withChoice(MBTI_ISTP, 'EI', 'ESTP', '   ', T0)!.choice).toEqual({ part: 'EI', code: 'ESTP', at: T0 });
  });

  it('motivo limpo e cortado em 200', () => {
    expect(withChoice(MBTI_ISTP, 'EI', 'INTP', 'a\u0007'.repeat(300), T0)!.choice!.reason!.length).toBe(200);
  });

  it('withoutChoice remove só a escolha', () => {
    const r = withChoice(MBTI_ISTP, 'EI', 'INTP', '', T0)!;
    const out = withoutChoice(r);
    expect(out.choice).toBeUndefined();
    expect('choice' in out).toBe(false);
    expect(out.answers).toEqual(MBTI_ISTP.answers);
  });

  it('vizinhos MBTI trocam a letra contestada', () => {
    const n = neighborsForPart(MBTI_ISTP, 'EI');
    expect(n.length).toBeGreaterThan(0);
    expect(n.length).toBeLessThanOrEqual(3);
    expect(n.every((x) => x.code[0] === 'E')).toBe(true);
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

  it('otherOptions: MBTI e AP sem o oficial', () => {
    expect(otherOptions(MBTI_ISTP, 'EI')).not.toContain('ISTP');
    expect(otherOptions(MBTI_ISTP, 'EI')).toHaveLength(15);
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
    expect(choiceTopsOf({ mbti: MBTI_ISTP, eneagrama: ENNEA_SP8 })).toBeNull();
    const sameType = withChoice(ENNEA_SP8, 'instinto', 'sx8', '', T0)!;
    expect(choiceTopsOf({ eneagrama: sameType })).toBeNull();
    const mbti = withChoice(MBTI_ISTP, 'EI', 'ESTP', '', T0)!;
    expect(choiceTopsOf({ mbti, eneagrama: ENNEA_SP8 })).toEqual({ system: 'mbti', code: 'ESTP' });
    // instinto igual ao oficial no tipo: tenta o próximo módulo com escolha
    const ap = withChoice(AP_VLEF, 'ordem', 'VLFE', '', T0)!;
    expect(choiceTopsOf({ eneagrama: sameType, ap })).toEqual({ system: 'ap', code: 'VLFE' });
    const other = withChoice(ENNEA_SP8, 'tipo', 'sp7', '', T0)!;
    expect(choiceTopsOf({ eneagrama: other })).toEqual({ system: 'eneagrama', code: '7' });
  });

  it('contestPayload: só 5 chaves, nunca o motivo', () => {
    const r = withChoice(MBTI_ISTP, 'EI', 'ESTP', 'segredo', T0)!;
    const p = contestPayload(r, 'EI', 'ESTP');
    expect(Object.keys(p).sort()).toEqual(['chosen', 'module', 'official', 'part', 'revised']);
    expect(p).toEqual({ module: 'mbti', part: 'EI', official: 'ISTP', chosen: 'ESTP', revised: 0 });
    expect(JSON.stringify(p)).not.toContain('segredo');
  });
});

describe('contestação: validação e link', () => {
  it('sanitizeContestFields descarta campos ruins sem lançar', () => {
    expect(sanitizeContestFields('mbti', { choice: { part: 'EI', code: 'ZZZZ', at: T0 } } as never, MBTI_ISTP.answers)).toEqual({});
    expect(sanitizeContestFields('mbti', { revised: { count: -1, at: T0 } } as never, MBTI_ISTP.answers)).toEqual({});
    expect(sanitizeContestFields('bigfive', { choice: { part: 'EI', code: 'INTP', at: T0 } } as never, {})).toEqual({});
  });

  it('sanitizeContestFields: parte errada, código igual ao oficial e motivo longo caem', () => {
    const a = MBTI_ISTP.answers;
    expect(sanitizeContestFields('mbti', { choice: { part: 'tipo', code: 'INTP', at: T0 } } as never, a)).toEqual({});
    expect(sanitizeContestFields('mbti', { choice: { part: 'EI', code: 'ISTP', at: T0 } } as never, a)).toEqual({});
    expect(
      sanitizeContestFields('mbti', { choice: { part: 'EI', code: 'ESTP', at: T0, reason: 'x'.repeat(201) } } as never, a),
    ).toEqual({});
    expect(sanitizeContestFields('mbti', { choice: 'lixo' } as never, a)).toEqual({});
    expect(sanitizeContestFields('mbti', null as never, a)).toEqual({});
  });

  it('sanitizeContestFields mantém campos válidos', () => {
    const a = MBTI_ISTP.answers;
    const revised = withRevision(MBTI_ISTP, { [eiIds[0]]: 0 }, T1).result;
    const raw = withChoice(revised, 'EI', 'INTP', 'motivo', T0)!;
    const out = sanitizeContestFields('mbti', raw, revised.answers);
    expect(out.revised).toEqual({ count: 1, at: T1 });
    expect(out.firstAnswers).toEqual(a);
    expect(out.choice).toEqual({ part: 'EI', code: 'INTP', reason: 'motivo', at: T0 });
  });

  it('sanitizeContestFields: revisão com contagem fora da faixa ou firstAnswers incompleto', () => {
    const a = MBTI_ISTP.answers;
    expect(sanitizeContestFields('mbti', { revised: { count: 33, at: T0 }, firstAnswers: a } as never, a)).toEqual({});
    expect(sanitizeContestFields('mbti', { revised: { count: 1.5, at: T0 }, firstAnswers: a } as never, a)).toEqual({});
    expect(sanitizeContestFields('mbti', { revised: { count: 1, at: 'ontem' }, firstAnswers: a } as never, a)).toEqual({});
    const out = sanitizeContestFields('mbti', { revised: { count: 1, at: T0 }, firstAnswers: { [eiIds[0]]: 1 } } as never, a);
    expect(out.revised).toBeUndefined();
    expect(out.firstAnswers).toBeUndefined();
    // firstAnswers sem revised não fica
    expect(sanitizeContestFields('mbti', { firstAnswers: a } as never, a)).toEqual({});
  });

  it('sanitizeContestFields: revised cai junto com firstAnswers inválido ou ausente', () => {
    const a = MBTI_ISTP.answers;
    expect(sanitizeContestFields('mbti', { revised: { count: 1, at: T0 }, firstAnswers: { [eiIds[0]]: 1 } } as never, a)).toEqual({});
    expect(sanitizeContestFields('mbti', { revised: { count: 1, at: T0 } } as never, a)).toEqual({});
  });

  it('shareChoices nunca leva o motivo', () => {
    const r = withChoice(MBTI_ISTP, 'EI', 'INTP', 'segredo', T0)!;
    expect(JSON.stringify(shareChoices({ mbti: r }))).not.toContain('segredo');
    expect(shareChoices({ mbti: r })).toEqual({ mbti: { revised: 0, choice: { part: 'EI', code: 'INTP' } } });
    expect(shareChoices({ mbti: MBTI_ISTP })).toEqual({});
  });

  it('shareChoices leva só a contagem quando há revisão sem escolha', () => {
    const r = withRevision(MBTI_ISTP, { [eiIds[0]]: 0 }, T1).result;
    expect(shareChoices({ mbti: r, ap: AP_VLEF })).toEqual({ mbti: { revised: 1, choice: null } });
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
  const results = { mbti: MBTI_ISTP, eneagrama: ENNEA_SP8 };
  const neighbors = [
    { code: 'INTP', p: 0.2 },
    { code: 'ESTP', p: 0.1 },
  ];

  it('une oficial e vizinhos sem repetir', () => {
    const got = contestLeituras(results, 'mbti', neighbors, [both, estp, enfj]);
    expect(got.map((l) => l.id)).toEqual(['istp-intp-8', 'estp-8']);
  });

  it('no Eneagrama troca só o dígito do tipo', () => {
    const nine: Leitura = { ...base, id: 'istp-9', a: { system: 'mbti', codes: ['ISTP'] }, b: { system: 'eneagrama', types: [9] } };
    const got = contestLeituras(results, 'eneagrama', [{ code: 'sp9', p: 0.1 }], [both, nine]);
    expect(got.map((l) => l.id)).toEqual(['istp-intp-8', 'istp-9']);
  });
});
