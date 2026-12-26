import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buildDisplay } from '../src/components/Quiz';
import { EnneaResult } from '../src/components/results/ModuleResults';
import { FONTES } from '../src/lib/data/fontes';
import { getResultLabels } from '../src/lib/data/labels';
import { PAIR_LABELS } from '../src/lib/data/labels-quiz';
import { ENNEA_FONTES, ENNEA_ORDER, ENNEA_QUESTIONS } from '../src/lib/data/questions/eneagrama';
import { buildResult, getItems, MODULES, validateAnswers } from '../src/lib/modules';
import { ENNEA_TYPES, INSTINCTS, scoreEnneagram } from '../src/lib/scoring/eneagrama';
import { PAIR_VALUES } from '../src/lib/scoring/pairs';
import { mulberry32, normalSampler } from '../src/lib/scoring/stats';
import type { Answers, EnneaTarget } from '../src/lib/types';
import { enneaAnswers } from './contest-fixtures';

const typePairs = ENNEA_QUESTIONS.filter((q) => typeof q.a.target === 'number');
const instPairs = ENNEA_QUESTIONS.filter((q) => typeof q.a.target === 'string');
const byId = new Map(ENNEA_QUESTIONS.map((q) => [q.id, q]));
const all = (v: number): Answers => Object.fromEntries(ENNEA_QUESTIONS.map((q) => [q.id, v]));
const key = (x: EnneaTarget, y: EnneaTarget) => [x, y].map(String).sort().join('-');
const side = (qs: typeof ENNEA_QUESTIONS, t: EnneaTarget, s: 'a' | 'b') => qs.filter((q) => q[s].target === t).length;

describe('perguntas do Eneagrama: equilíbrio', () => {
  it('cada par de tipos aparece uma vez, e cada tipo fica 4 vezes de cada lado', () => {
    expect(typePairs).toHaveLength(36);
    expect(new Set(typePairs.map((q) => key(q.a.target, q.b.target))).size).toBe(36);
    for (const t of ENNEA_TYPES) {
      expect([t, side(typePairs, t, 'a'), side(typePairs, t, 'b')]).toEqual([t, 4, 4]);
    }
  });

  it('cada par de instintos aparece 4 vezes, 2 de cada lado', () => {
    expect(instPairs).toHaveLength(12);
    for (const [x, y] of [['sp', 'so'], ['sp', 'sx'], ['so', 'sx']] as const) {
      expect(instPairs.filter((q) => q.a.target === x && q.b.target === y), `${x}-${y}`).toHaveLength(2);
      expect(instPairs.filter((q) => q.a.target === y && q.b.target === x), `${y}-${x}`).toHaveLength(2);
    }
  });

  it('a ordem cobre as 48 e não repete tipo em perguntas de tipo seguidas', () => {
    expect([...ENNEA_ORDER].sort()).toEqual(ENNEA_QUESTIONS.map((q) => q.id).sort());
    const order = ENNEA_ORDER.map((id) => byId.get(id)!);
    const types = order.filter((q) => typeof q.a.target === 'number');
    for (let i = 1; i < types.length; i++) {
      const prev = [types[i - 1].a.target, types[i - 1].b.target];
      expect([types[i].id, prev.includes(types[i].a.target) || prev.includes(types[i].b.target)]).toEqual([types[i].id, false]);
    }
    // Uma pergunta de instinto a cada três de tipo.
    for (let i = 3; i < order.length; i += 4) expect(typeof order[i].a.target).toBe('string');
  });
});

describe('perguntas do Eneagrama: texto', () => {
  const texts = ENNEA_QUESTIONS.flatMap((q) => [q.a.text, q.b.text]);
  const everything = [...texts, ...ENNEA_QUESTIONS.map((q) => q.prompt)];

  it('frases curtas, do mesmo tamanho no par, que completam a situação', () => {
    for (const q of ENNEA_QUESTIONS) {
      expect([q.id, q.prompt.endsWith('…')]).toEqual([q.id, true]);
      for (const { text } of [q.a, q.b]) {
        expect([q.id, text.length <= 72, /[.!?…]$/.test(text), text[0] === text[0].toLowerCase()]).toEqual([q.id, true, false, true]);
      }
      expect([q.id, Math.abs(q.a.text.length - q.b.text.length) <= 16]).toEqual([q.id, true]);
    }
  });

  it('nenhuma frase ou situação se repete', () => {
    expect(new Set(everything).size).toBe(everything.length);
  });

  it('sem jargão, sem flexão de gênero e sem absolutos', () => {
    const joined = everything.join(' ');
    expect(joined).not.toMatch(/eneagrama|\btipo\b|\basa\b|instinto|autopreserva|fóbic|paixão|fixaç|tríade|subtipo/i);
    expect(joined).not.toMatch(/\b(tranquil|calad|sozinh|organizad|cansad|animad|preparad|amad|querid[oa] por|ocupad|obrigad|autêntic)[oa]\b/i);
    expect(joined).not.toMatch(/\bnunca\b|\bsempre\b/i);
  });

  it('nenhum tipo fica quase sempre com a frase mais longa', () => {
    for (const t of [...ENNEA_TYPES, ...INSTINCTS]) {
      const mine = ENNEA_QUESTIONS.filter((q) => q.a.target === t || q.b.target === t);
      expect(mine).toHaveLength(8);
      const longer = mine.filter((q) => {
        const d = q.a.text.length - q.b.text.length;
        return (q.a.target === t && d > 0) || (q.b.target === t && d < 0);
      }).length;
      expect([t, longer >= 1 && longer <= 7]).toEqual([t, true]);
    }
  });

  it('as fontes das perguntas existem na bibliografia', () => {
    const ids = FONTES.map((f) => f.id);
    expect(ENNEA_FONTES.length).toBeGreaterThan(0);
    for (const id of ENNEA_FONTES) expect(ids).toContain(id);
  });
});

describe('questionário em pares', () => {
  it('o módulo mostra pares com cinco respostas, e “Não sei” fica no meio', () => {
    expect(MODULES.eneagrama).toMatchObject({ kind: 'pair', version: 'enea-2' });
    expect(PAIR_LABELS).toHaveLength(5);
    expect(PAIR_LABELS[2][0]).toBe('Não sei');
    expect(PAIR_VALUES).toHaveLength(5);
    // Simétrico: trocar os lados na tela só inverte o sinal.
    PAIR_VALUES.forEach((v, i) => expect(v + PAIR_VALUES[4 - i]).toBe(0));
    for (const item of getItems('eneagrama')) expect(item.kind).toBe('pair');
  });

  it('aceita respostas de 0 a 4 e recusa as notas do teste antigo', () => {
    expect(validateAnswers('eneagrama', all(0))).toBeNull();
    expect(validateAnswers('eneagrama', all(4))).toBeNull();
    expect(validateAnswers('eneagrama', all(5))).toMatch(/inválida/);
    expect(validateAnswers('eneagrama', { e1a: 5 })).toMatch(/ausente|desconhecida/);
  });
});

describe('par na tela', () => {
  it('com o lado trocado, cada botão guarda a resposta da frase que está daquele lado', () => {
    const sides = new Set<boolean>();
    for (const item of getItems('eneagrama')) {
      if (item.kind !== 'pair') throw new Error(item.kind);
      const d = buildDisplay(item, 12345);
      const swapped = d.left === item.b;
      sides.add(swapped);
      expect([d.left, d.right].sort()).toEqual([item.a, item.b].sort());
      // O primeiro botão é "Com certeza" a frase da esquerda, seja ela qual for.
      expect(d.options.map((o) => o.value)).toEqual(swapped ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4]);
      expect(d.options[2]).toMatchObject({ label: 'Não sei', value: 2 });
    }
    expect(sides).toEqual(new Set([true, false]));
  });
});

describe('conta por pares', () => {
  it.each(ENNEA_TYPES)('quem escolhe sempre o motivo do tipo %i chega nele', (t) => {
    for (const inst of INSTINCTS) {
      const s = scoreEnneagram(enneaAnswers(t, inst));
      expect(s.top).toBe(t);
      expect(s.verdict).toBe('claro');
      expect(s.instincts[0].inst).toBe(inst);
      expect(s.subtype.code).toBe(`${inst}${t}`);
      expect(s.types.reduce((x, y) => x + y.p, 0)).toBeCloseTo(1, 2);
      expect(s.stacks[0].order[0]).toBe(inst);
    }
  });

  it('a asa é o vizinho que ganha mais pares', () => {
    const a = enneaAnswers(4, 'sp');
    const lean = (t: number) => {
      const out = { ...a };
      for (const q of typePairs) {
        if (q.a.target === 4 || q.b.target === 4) continue;
        if (q.a.target === t) out[q.id] = 1;
        if (q.b.target === t) out[q.id] = 3;
      }
      return scoreEnneagram(out);
    };
    expect(lean(5)).toMatchObject({ top: 4, wing: { type: 5 } });
    expect(lean(3)).toMatchObject({ top: 4, wing: { type: 3 } });
    // Vizinhos do 9 e do 1 dão a volta no círculo.
    expect([8, 1]).toContain(scoreEnneagram(enneaAnswers(9, 'so')).wing!.type);
    expect([9, 2]).toContain(scoreEnneagram(enneaAnswers(1, 'so')).wing!.type);
  });

  it('“Não sei” em tudo não favorece ninguém e gera alerta', () => {
    const s = scoreEnneagram(all(2));
    expect(s.verdict).toBe('inconclusivo');
    expect(s.unsure).toBe(1);
    for (const t of s.types) {
      expect(t.p).toBeGreaterThan(0.08);
      expect(t.p).toBeLessThan(0.15);
    }
    for (const i of s.instincts) expect(Math.abs(i.p - 1 / 3)).toBeLessThan(0.04);
    expect(s.wing!.p).toBeLessThan(0.6);
    const flags = buildResult('eneagrama', all(2), {}, {}).quality.flags.map((f) => f.code);
    expect(flags).toContain('pouca-diferenciacao');
  });

  it('escolher só o lado A, ou só o B, não fabrica um tipo', () => {
    // Cada tipo está 4 vezes de cada lado, então responder no automático se anula.
    for (const v of [0, 4]) expect(scoreEnneagram(all(v)).verdict).toBe('inconclusivo');
  });

  it('inverter todas as respostas inverte o quanto cada tipo puxa', () => {
    const rng = mulberry32(7);
    const a: Answers = Object.fromEntries(ENNEA_QUESTIONS.map((q) => [q.id, Math.floor(rng() * 5)]));
    const flipped = Object.fromEntries(Object.entries(a).map(([id, v]) => [id, 4 - v]));
    const pulls = (x: Answers) => new Map(scoreEnneagram(x).types.map((t) => [t.type, t.pull]));
    const [p, n] = [pulls(a), pulls(flipped)];
    for (const t of ENNEA_TYPES) expect(p.get(t)! + n.get(t)!).toBeCloseTo(0, 5);
  });

  it('mesmas respostas, mesmo resultado', () => {
    const a = enneaAnswers(6, 'sx');
    expect(scoreEnneagram(a)).toEqual(scoreEnneagram(a));
  });

  it('a chance mostrada combina com o acerto, em pessoas simuladas', () => {
    // Três jeitos de responder: normal, quase tudo "com certeza" e quase tudo "não sei".
    for (const [name, stretch] of [['normal', 1], ['só com certeza', 40], ['quase tudo não sei', 0.3]] as const) {
      const rng = mulberry32(2026);
      const normal = normalSampler(rng);
      const people = 260;
      let hits = 0;
      let shown = 0;
      let clear = 0;
      let clearHits = 0;
      const appeal = new Map(ENNEA_QUESTIONS.map((q) => [q.id, 0.3 * normal()]));
      for (let i = 0; i < people; i++) {
        const theta = new Map<EnneaTarget, number>([...ENNEA_TYPES, ...INSTINCTS].map((t) => [t, 0.6 * normal()]));
        const truth = ENNEA_TYPES.reduce((x, y) => (theta.get(y)! > theta.get(x)! ? y : x));
        const answers: Answers = Object.fromEntries(
          ENNEA_QUESTIONS.map((q) => {
            const x = theta.get(q.a.target)! - theta.get(q.b.target)! + appeal.get(q.id)! + 0.8 * normal();
            const size = Math.abs(x) * stretch;
            const step = size < 0.25 ? 0 : size < 1.1 ? 1 : 2;
            return [q.id, x > 0 ? 2 - step : 2 + step];
          }),
        );
        const s = scoreEnneagram(answers);
        const hit = Number(s.top === truth);
        hits += hit;
        shown += s.topP;
        if (s.verdict === 'claro') {
          clear++;
          clearHits += hit;
        }
      }
      expect(Math.abs(shown - hits) / people, name).toBeLessThan(0.08);
      expect(hits / people, name).toBeGreaterThan(0.45);
      expect(clearHits / clear, name).toBeGreaterThan(0.7);
    }
  }, 60_000);
});

describe('resultado na tela', () => {
  it('mostra tipo, asa, subtipo e instinto sem quebrar', () => {
    const s = scoreEnneagram(enneaAnswers(5, 'sx'));
    const html = renderToStaticMarkup(createElement(EnneaResult, { s, labels: getResultLabels() }));
    expect(html).toContain('Tipo');
    expect(html).toContain('SX5');
    expect(html).not.toMatch(/NaN|undefined/);
  });
});
