import { describe, expect, it } from 'vitest';
import { sloanCode, sloanOptions } from '../src/lib/sloan';
import type { BigFiveFactor, BigFiveSummary, FactorResult } from '../src/lib/types';

function summary(sides: Record<BigFiveFactor, FactorResult['side']>): BigFiveSummary {
  const factors = (['O', 'C', 'E', 'A', 'N'] as BigFiveFactor[]).map((factor) => ({
    factor, mean: 3, sd: 1, n: 10, ci: [2.5, 3.5] as [number, number], pct: 50, ciPct: [40, 60] as [number, number], side: sides[factor],
  }));
  return { factors, acquiescence: 0 };
}

describe('sloanCode', () => {
  it('traduz na ordem S/R, L/C, O/U, A/E, I/N', () => {
    // E baixo, N baixo, C baixo, A alto, O alto → RCUAI
    expect(sloanCode(summary({ E: 'abaixo', N: 'abaixo', C: 'abaixo', A: 'acima', O: 'acima' }))).toBe('RCUAI');
    expect(sloanCode(summary({ E: 'acima', N: 'acima', C: 'acima', A: 'abaixo', O: 'abaixo' }))).toBe('SLOEN');
  });

  it('usa x quando o traço está perto do meio', () => {
    expect(sloanCode(summary({ E: 'meio', N: 'abaixo', C: 'meio', A: 'acima', O: 'acima' }))).toBe('xCxAI');
  });
});

function withMeans(means: Record<BigFiveFactor, number>, sides: Record<BigFiveFactor, FactorResult['side']>): BigFiveSummary {
  const s = summary(sides);
  for (const f of s.factors) {
    f.mean = means[f.factor];
    f.ci = [f.mean - 0.6, f.mean + 0.6];
  }
  return s;
}

describe('sloanOptions', () => {
  it('sem x, só há um código', () => {
    const s = summary({ E: 'abaixo', N: 'abaixo', C: 'abaixo', A: 'acima', O: 'acima' });
    expect(sloanOptions(s)).toEqual([{ code: 'RCUAI', p: 1 }]);
  });

  it('abre cada x nas duas letras, ordena pela chance e soma 1', () => {
    const s = withMeans(
      { E: 1.7, N: 2.6, C: 3.4, A: 4.1, O: 4.9 },
      { E: 'abaixo', N: 'meio', C: 'meio', A: 'acima', O: 'acima' },
    );
    const opts = sloanOptions(s);
    expect(opts.map((o) => o.code).sort()).toEqual(['RCOAI', 'RCUAI', 'RLOAI', 'RLUAI']);
    expect(opts[0].code).toBe('RCOAI'); // N abaixo de 3 → C; Conscienciosidade acima de 3 → O
    expect(opts.reduce((a, o) => a + o.p, 0)).toBeCloseTo(1, 6);
    for (let i = 1; i < opts.length; i++) expect(opts[i - 1].p).toBeGreaterThanOrEqual(opts[i].p);
  });

  it('média exatamente no meio fica meio a meio', () => {
    const s = withMeans(
      { E: 3, N: 1.5, C: 1.5, A: 4.5, O: 4.5 },
      { E: 'meio', N: 'abaixo', C: 'abaixo', A: 'acima', O: 'acima' },
    );
    const opts = sloanOptions(s);
    expect(opts).toHaveLength(2);
    expect(opts[0].p).toBeCloseTo(0.5, 6);
  });
});
