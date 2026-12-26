import { describe, expect, it } from 'vitest';
import { answersChanged, traitChanges, typeChanges } from '../src/lib/comparison';
import { BIGFIVE_QUESTIONS } from '../src/lib/data/questions/bigfive';
import { scoreBigFive } from '../src/lib/scoring/bigfive';
import { mulberry32, normalSampler } from '../src/lib/scoring/stats';
import type { Answers, BigFiveFactor } from '../src/lib/types';
import { addMonths, gapText, hasReviewDate, monthsBetween, reviewOf } from '../src/lib/validade';
import { AP_VLEF, ENNEA_SP8, SOCIO_LSI } from './contest-fixtures';

const d = (y: number, m: number, day: number, h = 12) => new Date(y, m - 1, day, h);
const ymd = (x: Date) => [x.getFullYear(), x.getMonth() + 1, x.getDate()];

describe('prazo para refazer', () => {
  it('só o Big Five tem prazo', () => {
    expect(hasReviewDate('bigfive')).toBe(true);
    for (const id of ['eneagrama', 'socionics', 'ap'] as const) expect(hasReviewDate(id)).toBe(false);
  });

  it('um ano, ou seis meses para quem tem menos de 25', () => {
    const r = reviewOf(d(2026, 12, 26).toISOString(), d(2027, 6, 25))!;
    expect(ymd(r.from)).toEqual([2027, 12, 26]);
    expect(ymd(r.youngFrom)).toEqual([2027, 6, 26]);
    expect([r.due, r.youngDue]).toEqual([false, false]);
    expect(reviewOf(d(2026, 12, 26).toISOString(), d(2027, 6, 26))).toMatchObject({ due: false, youngDue: true });
    expect(reviewOf(d(2026, 12, 26).toISOString(), d(2027, 12, 26))).toMatchObject({ due: true, youngDue: true });
  });

  it('fim de mês cai no último dia do mês de chegada', () => {
    expect(ymd(addMonths(d(2026, 8, 31), 6))).toEqual([2027, 2, 28]);
    expect(ymd(addMonths(d(2028, 2, 29), 12))).toEqual([2029, 2, 28]);
    expect(ymd(addMonths(d(2026, 12, 31), 2))).toEqual([2027, 2, 28]);
  });

  it('data que não dá para ler não vira prazo, e data no futuro não vence', () => {
    expect(reviewOf('ontem', new Date())).toBeNull();
    expect(reviewOf('', new Date())).toBeNull();
    expect(reviewOf(d(2030, 1, 1).toISOString(), d(2027, 1, 1))).toMatchObject({ due: false, youngDue: false });
  });

  it('intervalo por extenso', () => {
    const a = d(2026, 12, 26);
    expect(gapText(a, d(2026, 12, 26, 18))).toBe('menos de um dia');
    expect(gapText(a, d(2026, 12, 27))).toBe('1 dia');
    expect(gapText(a, d(2027, 1, 25))).toBe('30 dias');
    expect(gapText(a, d(2027, 1, 26))).toBe('1 mês');
    expect(gapText(a, d(2027, 8, 27))).toBe('8 meses');
    expect(gapText(a, d(2027, 12, 26))).toBe('1 ano');
    expect(gapText(a, d(2029, 3, 1))).toBe('2 anos e 2 meses');
    expect(monthsBetween(d(2027, 1, 1), d(2026, 1, 1))).toBe(0);
  });
});

/** Respostas em que cada fator tem a média pedida (já contando os itens invertidos). */
function answersWith(target: (f: BigFiveFactor, i: number) => number): Answers {
  const seen: Partial<Record<BigFiveFactor, number>> = {};
  return Object.fromEntries(
    BIGFIVE_QUESTIONS.map((q) => {
      const i = seen[q.factor] ?? 0;
      seen[q.factor] = i + 1;
      const v = Math.min(5, Math.max(1, Math.round(target(q.factor, i))));
      return [q.id, q.key === 1 ? v : 6 - v];
    }),
  );
}

describe('o que mudou no Big Five', () => {
  it('respostas iguais não mudam nada, e uma virada grande aparece só no traço dela', () => {
    const base = answersWith((_, i) => 3 + (i % 2));
    for (const c of traitChanges(scoreBigFive(base), scoreBigFive(base))) {
      expect(c.beyond).toBe(false);
      expect(c.after).toBe(c.before);
    }
    const calmer = answersWith((f, i) => (f === 'N' ? 1 : 3) + (i % 2));
    const out = traitChanges(scoreBigFive(base), scoreBigFive(calmer));
    expect(out.filter((c) => c.beyond).map((c) => c.factor)).toEqual(['N']);
    expect(out.find((c) => c.factor === 'N')!.after).toBeLessThan(out.find((c) => c.factor === 'N')!.before);
  });

  it('em pessoas simuladas, quase não inventa mudança e acha as grandes', () => {
    const rng = mulberry32(25);
    const normal = normalSampler(rng);
    const rate = (shift: number) => {
      let beyond = 0;
      let total = 0;
      for (let k = 0; k < 800; k++) {
        const trait = 3.3 + 0.65 * normal();
        const item = Array.from({ length: 10 }, () => 0.6 * normal()); // jeito da pessoa com cada pergunta
        const day = (s: number) => {
          const mood = Object.fromEntries(['O', 'C', 'E', 'A', 'N'].map((f) => [f, 0.2 * normal()]));
          return scoreBigFive(answersWith((f, i) => trait + s + item[i] + mood[f] + 0.8 * normal()));
        };
        for (const c of traitChanges(day(0), day(shift))) {
          total++;
          beyond += Number(c.beyond);
        }
      }
      return beyond / total;
    };
    const [none, big] = [rate(0), rate(1.2)];
    expect(none).toBeLessThan(0.055);
    expect(none).toBeGreaterThan(0.02);
    expect(big).toBeGreaterThan(0.5);
    expect(big).toBeLessThan(0.65);
  });
});

describe('o que mudou nos testes de tipo', () => {
  it('traz antes e depois de cada parte', () => {
    expect(typeChanges(SOCIO_LSI, SOCIO_LSI)).toMatchObject([{ part: 'tipo', same: true, after: { label: 'LSI' } }]);
    expect(typeChanges(ENNEA_SP8, ENNEA_SP8).map((c) => [c.part, c.after.label])).toEqual([
      ['tipo', 'Tipo 8'],
      ['instinto', 'sp'],
    ]);
    expect(typeChanges(SOCIO_LSI, AP_VLEF)).toEqual([]);
  });

  it('conta as respostas diferentes', () => {
    expect(answersChanged(SOCIO_LSI.answers, SOCIO_LSI.answers)).toBe(0);
    const id = Object.keys(SOCIO_LSI.answers)[0];
    expect(answersChanged(SOCIO_LSI.answers, { ...SOCIO_LSI.answers, [id]: 3 - SOCIO_LSI.answers[id] })).toBe(1);
  });
});
