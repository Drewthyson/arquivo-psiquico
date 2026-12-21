import { describe, expect, it } from 'vitest';
import { sloanCode } from '../src/lib/sloan';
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
