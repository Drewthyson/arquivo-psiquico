import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ApResult } from '../src/components/results/ModuleResults';
import { AP_TYPE_CODES } from '../src/lib/data/fichas/ap';
import { FONTES } from '../src/lib/data/fontes';
import { getResultLabels } from '../src/lib/data/labels';
import { AP_FONTES, AP_ORDER, AP_QUESTIONS } from '../src/lib/data/questions/ap';
import { buildResult, getItems, MODULES, validateAnswers } from '../src/lib/modules';
import { AP_ASPECTS, AP_POSITIONS, scoreAp } from '../src/lib/scoring/ap';
import { mulberry32, normalSampler } from '../src/lib/scoring/stats';
import type { Answers, ApAspect } from '../src/lib/types';
import { apAnswers } from './contest-fixtures';

const byId = new Map(AP_QUESTIONS.map((q) => [q.id, q]));
const all = (v: number): Answers => Object.fromEntries(AP_QUESTIONS.map((q) => [q.id, v]));
const pairOf = (q: (typeof AP_QUESTIONS)[number]) => [q.a.target, q.b.target].sort().join('');

describe('perguntas da Psicosofia: equilíbrio', () => {
  it('cada posição compara cada par de áreas duas vezes, uma de cada lado', () => {
    expect(AP_QUESTIONS).toHaveLength(48);
    for (const pos of AP_POSITIONS) {
      const mine = AP_QUESTIONS.filter((q) => q.pos === pos);
      expect(mine).toHaveLength(12);
      for (const x of AP_ASPECTS) {
        for (const y of AP_ASPECTS) {
          if (x === y) continue;
          expect(mine.filter((q) => q.a.target === x && q.b.target === y), `${pos} ${x}${y}`).toHaveLength(1);
        }
      }
    }
  });

  it('o código da pergunta combina com a posição e as áreas dela', () => {
    for (const q of AP_QUESTIONS) {
      const [, pos, pair] = q.id.match(/^p([1-4])([vlef]{2})[12]$/)!;
      expect([q.id, Number(pos)]).toEqual([q.id, q.pos]);
      expect([q.id, [...pair.toUpperCase()].sort().join('')]).toEqual([q.id, pairOf(q)]);
    }
  });

  it('a ordem cobre as 48, reveza as posições e muda o par de áreas a cada pergunta', () => {
    expect([...AP_ORDER].sort()).toEqual(AP_QUESTIONS.map((q) => q.id).sort());
    const order = AP_ORDER.map((id) => byId.get(id)!);
    for (let i = 1; i < order.length; i++) {
      expect([order[i].id, order[i].pos === order[i - 1].pos]).toEqual([order[i].id, false]);
      expect([order[i].id, pairOf(order[i]) === pairOf(order[i - 1])]).toEqual([order[i].id, false]);
    }
  });
});

describe('perguntas da Psicosofia: texto', () => {
  const everything = AP_QUESTIONS.flatMap((q) => [q.prompt, q.a.text, q.b.text]);

  it('frases curtas, do mesmo tamanho no par, que completam a situação', () => {
    for (const q of AP_QUESTIONS) {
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
    expect(joined).not.toMatch(/psicosofia|\baspecto|\bposição\b|vontade \(|1ª|self|others/i);
    expect(joined).not.toMatch(/\b(tranquil|calad|sozinh|organizad|cansad|animad|preparad|amad|ocupad|obrigad|sensíve|segur|intimidad)[oa]\b/i);
    expect(joined).not.toMatch(/\bnunca\b|\bsempre\b/i);
  });

  it('nenhuma área fica quase sempre com a frase mais longa', () => {
    for (const t of AP_ASPECTS) {
      const mine = AP_QUESTIONS.filter((q) => q.a.target === t || q.b.target === t);
      expect(mine).toHaveLength(24);
      const longer = mine.filter((q) => {
        const d = q.a.text.length - q.b.text.length;
        return (q.a.target === t && d > 0) || (q.b.target === t && d < 0);
      }).length;
      expect([t, longer >= 6 && longer <= 18, longer]).toEqual([t, true, longer]);
    }
  });

  it('as fontes das perguntas existem na bibliografia', () => {
    const ids = FONTES.map((f) => f.id);
    expect(AP_FONTES.length).toBeGreaterThan(0);
    for (const id of AP_FONTES) expect(ids).toContain(id);
  });
});

describe('questionário', () => {
  it('são pares com “Não sei”, e as respostas do teste antigo não servem', () => {
    expect(MODULES.ap).toMatchObject({ kind: 'pair', version: 'ap-2' });
    for (const item of getItems('ap')) expect(item.kind).toBe('pair');
    expect(validateAnswers('ap', all(0))).toBeNull();
    expect(validateAnswers('ap', all(4))).toBeNull();
    expect(validateAnswers('ap', all(5))).toMatch(/inválida/);
    expect(validateAnswers('ap', { v1: 1 })).toMatch(/ausente|desconhecida/);
  });
});

describe('conta da Psicosofia', () => {
  it.each(AP_TYPE_CODES)('quem responde como %s chega nele', (code) => {
    const s = scoreAp(apAnswers(code));
    expect(s.top).toBe(code);
    expect(s.verdict).toBe('claro');
    expect(s.ranking).toHaveLength(24);
    expect(s.ranking.reduce((x, r) => x + r.p, 0)).toBeCloseTo(1, 2);
    // A área que o tipo põe em cada posição ganha as 6 comparações dela.
    [...code].forEach((a, i) => expect(s.counts[a as ApAspect][i]).toBe(6));
  });

  it('“Não sei” em tudo não favorece ninguém e gera alerta', () => {
    const s = scoreAp(all(2));
    expect(s.verdict).toBe('inconclusivo');
    expect(s.unsure).toBe(1);
    for (const r of s.ranking) {
      expect(r.p).toBeGreaterThan(0.025);
      expect(r.p).toBeLessThan(0.06);
    }
    expect(s.counts).toEqual({ V: [0, 0, 0, 0], L: [0, 0, 0, 0], E: [0, 0, 0, 0], F: [0, 0, 0, 0] });
    expect(buildResult('ap', all(2), {}, {}).quality.flags.map((f) => f.code)).toContain('pouca-diferenciacao');
  });

  it('escolher só o lado A, ou só o B, não fabrica um tipo', () => {
    for (const v of [0, 4]) expect(scoreAp(all(v)).verdict).toBe('inconclusivo');
  });

  it('gostar de uma área em todas as posições não decide sozinho o tipo', () => {
    // Escolher Vontade em tudo diz que ela importa, mas não em qual posição ela fica.
    const a = Object.fromEntries(AP_QUESTIONS.map((q) => [q.id, q.a.target === 'V' ? 0 : q.b.target === 'V' ? 4 : 2]));
    expect(scoreAp(a).verdict).toBe('inconclusivo');
  });

  it('mesmas respostas, mesmo resultado', () => {
    expect(scoreAp(apAnswers('FLEV'))).toEqual(scoreAp(apAnswers('FLEV')));
  });

  it('a chance mostrada combina com o acerto, em pessoas simuladas', () => {
    for (const [name, stretch] of [['normal', 1], ['só com certeza', 40], ['quase tudo não sei', 0.4]] as const) {
      const rng = mulberry32(2026);
      const normal = normalSampler(rng);
      const people = 260;
      let [hits, shown, clear, clearHits] = [0, 0, 0, 0];
      const appeal = new Map(AP_QUESTIONS.map((q) => [q.id, 0.3 * normal()]));
      for (let i = 0; i < people; i++) {
        // Afinidade de cada área com cada posição; o tipo de verdade é a melhor das 24 ordens.
        const theta = Object.fromEntries(AP_ASPECTS.map((a) => [a, AP_POSITIONS.map(() => 0.6 * normal())])) as Record<ApAspect, number[]>;
        const fit = (code: string) => [...code].reduce((x, a, p) => x + theta[a as ApAspect][p], 0);
        const truth = AP_TYPE_CODES.reduce((x, y) => (fit(y) > fit(x) ? y : x));
        const answers: Answers = Object.fromEntries(
          AP_QUESTIONS.map((q) => {
            const x = theta[q.a.target][q.pos - 1] - theta[q.b.target][q.pos - 1] + appeal.get(q.id)! + 0.8 * normal();
            const size = Math.abs(x) * stretch;
            const step = size < 0.25 ? 0 : size < 1.1 ? 1 : 2;
            return [q.id, x > 0 ? 2 - step : 2 + step];
          }),
        );
        const s = scoreAp(answers);
        const hit = Number(s.top === truth);
        hits += hit;
        shown += s.topP;
        if (s.verdict === 'claro') {
          clear++;
          clearHits += hit;
        }
      }
      expect(Math.abs(shown - hits) / people, name).toBeLessThan(0.08);
      expect(hits / people, name).toBeGreaterThan(0.4);
      expect(clearHits / clear, name).toBeGreaterThan(0.7);
    }
  }, 60_000);
});

describe('resultado na tela', () => {
  it('mostra o tipo e quantas comparações cada área ganhou', () => {
    const html = renderToStaticMarkup(createElement(ApResult, { s: scoreAp(apAnswers('VLEF')), labels: getResultLabels() }));
    expect(html).toContain('VLEF');
    expect(html).toContain('de 6');
    expect(html).not.toMatch(/NaN|undefined|situações por aspecto/);
  });
});
