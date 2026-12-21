import type { ApSummary, BigFiveSummary, EnneaSummary, MbtiSummary, ModuleResult } from './types';

/** Código curto de um resultado (para feedback, títulos e registros). */
export function resultCode(r: ModuleResult): string {
  switch (r.module) {
    case 'mbti': {
      const s = r.summary as MbtiSummary;
      return s.verdict === 'inconclusivo' ? s.display : s.top;
    }
    case 'bigfive': {
      const s = r.summary as BigFiveSummary;
      return s.factors.map((f) => `${f.factor}${Math.round(f.pct)}`).join(' ');
    }
    case 'eneagrama': {
      const s = r.summary as EnneaSummary;
      return s.wing && s.wing.p >= 0.6 ? `${s.top}w${s.wing.type}` : String(s.top);
    }
    case 'ap':
      return (r.summary as ApSummary).top;
  }
}
