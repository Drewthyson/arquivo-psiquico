import { describe, expect, it } from 'vitest';
import { buildResult, getItems, MODULE_IDS, validateAnswers } from '../src/lib/modules';
import { scoreAp } from '../src/lib/scoring/ap';
import { scoreBigFive } from '../src/lib/scoring/bigfive';
import { scoreEnneagram } from '../src/lib/scoring/eneagrama';
import { functionStack, scoreMbti, SOCIONICS_BY_MBTI } from '../src/lib/scoring/mbti';
import { mulberry32, normCdf } from '../src/lib/scoring/stats';
import { MBTI_QUESTIONS } from '../src/lib/data/questions/mbti';
import { BIGFIVE_QUESTIONS } from '../src/lib/data/questions/bigfive';
import { ENNEA_QUESTIONS } from '../src/lib/data/questions/eneagrama';
import { AP_QUESTIONS } from '../src/lib/data/questions/ap';
import type { Answers, ModuleId } from '../src/lib/types';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

function randomAnswers(id: ModuleId, seed: number): Answers {
  const rng = mulberry32(seed);
  const range: Record<ModuleId, [number, number]> = { mbti: [0, 3], bigfive: [1, 5], eneagrama: [1, 5], ap: [1, 4] };
  const [lo, hi] = range[id];
  const out: Answers = {};
  for (const item of getItems(id)) out[item.id] = lo + Math.floor(rng() * (hi - lo + 1));
  return out;
}

describe('estatística básica', () => {
  it('normCdf tem os valores conhecidos', () => {
    expect(normCdf(0)).toBeCloseTo(0.5, 6);
    expect(normCdf(1.96)).toBeCloseTo(0.975, 3);
    expect(normCdf(-1.96)).toBeCloseTo(0.025, 3);
  });
});

describe('MBTI', () => {
  it('respostas fortes e coerentes dão tipo claro', () => {
    const a: Answers = {};
    for (const q of MBTI_QUESTIONS) {
      // I, N, T, J
      a[q.id] = q.axis === 'EI' ? 3 : q.axis === 'SN' ? 3 : q.axis === 'TF' ? 0 : 0;
    }
    const r = scoreMbti(a);
    expect(r.top).toBe('INTJ');
    expect(r.verdict).toBe('claro');
    expect(r.display).toBe('INTJ');
    expect(r.topP).toBeGreaterThan(0.9);
  });

  it('eixo dividido ao meio fica indefinido e o veredito não é "claro"', () => {
    const a: Answers = {};
    for (const q of MBTI_QUESTIONS) a[q.id] = q.axis === 'TF' ? (Number(q.id.slice(2)) % 2 ? 0 : 3) : 3;
    const r = scoreMbti(a);
    const tf = r.axes.find((x) => x.axis === 'TF')!;
    expect(tf.clarity).toBe('indefinida');
    expect(r.display[2]).toBe('x');
    expect(r.verdict).toBe('inconclusivo');
  });

  it('probabilidades dos 16 tipos somam 1', () => {
    for (let s = 1; s <= 20; s++) {
      const r = scoreMbti(randomAnswers('mbti', s));
      expect(r.ranking).toHaveLength(16);
      expect(sum(r.ranking.map((x) => x.p))).toBeCloseTo(1, 2);
    }
  });

  it('pilhas de funções conhecidas', () => {
    expect(functionStack('INTJ')).toEqual(['Ni', 'Te', 'Fi', 'Se']);
    expect(functionStack('ESTP')).toEqual(['Se', 'Ti', 'Fe', 'Ni']);
    expect(functionStack('ENFJ')).toEqual(['Fe', 'Ni', 'Se', 'Ti']);
    expect(functionStack('ISFP')).toEqual(['Fi', 'Se', 'Ni', 'Te']);
    expect(functionStack('ISTJ')).toEqual(['Si', 'Te', 'Fi', 'Ne']);
    expect(functionStack('ENTP')).toEqual(['Ne', 'Ti', 'Fe', 'Si']);
  });

  it('correspondência Socionics cobre os 16 tipos sem repetir', () => {
    const values = Object.values(SOCIONICS_BY_MBTI);
    expect(Object.keys(SOCIONICS_BY_MBTI)).toHaveLength(16);
    expect(new Set(values).size).toBe(16);
  });
});

describe('Big Five', () => {
  it('itens invertidos são pontuados corretamente', () => {
    const a: Answers = {};
    // Extroversão alta: concorda com diretos e discorda dos invertidos
    for (const q of BIGFIVE_QUESTIONS) a[q.id] = q.factor === 'E' ? (q.key === 1 ? 5 : 1) : 3;
    const r = scoreBigFive(a);
    const e = r.factors.find((f) => f.factor === 'E')!;
    expect(e.mean).toBe(5);
    expect(e.side).toBe('acima');
    expect(r.factors.find((f) => f.factor === 'O')!.side).toBe('meio');
  });

  it('concordar com tudo é detectado como aquiescência', () => {
    const a: Answers = {};
    for (const q of BIGFIVE_QUESTIONS) a[q.id] = 5;
    const r = scoreBigFive(a);
    expect(r.acquiescence).toBeGreaterThan(1.5);
    const res = buildResult('bigfive', a, {}, {});
    expect(res.quality.flags.map((f) => f.code)).toContain('aquiescencia');
  });

  it('intervalo de confiança contém a média e fica dentro da escala', () => {
    for (let s = 1; s <= 20; s++) {
      const r = scoreBigFive(randomAnswers('bigfive', s));
      for (const f of r.factors) {
        expect(f.ci[0]).toBeLessThanOrEqual(f.mean);
        expect(f.ci[1]).toBeGreaterThanOrEqual(f.mean);
        expect(f.ci[0]).toBeGreaterThanOrEqual(1);
        expect(f.ci[1]).toBeLessThanOrEqual(5);
      }
    }
  });
});

describe('Eneagrama', () => {
  it('perfil nítido aponta o tipo e o instinto certos', () => {
    const a: Answers = {};
    for (const q of ENNEA_QUESTIONS) a[q.id] = q.target === 5 || q.target === 'sp' ? 5 : q.target === 4 ? 3 : 2;
    const r = scoreEnneagram(a);
    expect(r.top).toBe(5);
    expect(r.verdict).toBe('claro');
    expect(r.wing?.type).toBe(4);
    expect(r.instincts[0].inst).toBe('sp');
    expect(r.subtype.code).toBe('sp5');
  });

  it('é determinístico e as probabilidades somam 1', () => {
    const a = randomAnswers('eneagrama', 7);
    const r1 = scoreEnneagram(a);
    const r2 = scoreEnneagram(a);
    expect(r1).toEqual(r2);
    expect(sum(r1.types.map((t) => t.p))).toBeCloseTo(1, 2);
    expect(sum(r1.instincts.map((t) => t.p))).toBeCloseTo(1, 2);
    expect(sum(r1.stacks.map((t) => t.p))).toBeCloseTo(1, 2);
  });

  it('respostas todas iguais dão resultado inconclusivo e alerta', () => {
    const a: Answers = {};
    for (const q of ENNEA_QUESTIONS) a[q.id] = 4;
    const r = scoreEnneagram(a);
    expect(r.verdict).toBe('inconclusivo');
    const res = buildResult('eneagrama', a, {}, {});
    expect(res.quality.flags.map((f) => f.code)).toContain('pouca-diferenciacao');
  });
});

describe('Psicosofia (AP)', () => {
  it('padrão nítido recupera o tipo', () => {
    // V=1, L=2, F=3, E=4  →  VLFE
    const pos: Record<string, number> = { V: 1, L: 2, F: 3, E: 4 };
    const a: Answers = {};
    for (const q of AP_QUESTIONS) a[q.id] = pos[q.aspect];
    const r = scoreAp(a);
    expect(r.top).toBe('VLFE');
    expect(r.ranking).toHaveLength(24);
    expect(sum(r.ranking.map((x) => x.p))).toBeCloseTo(1, 2);
  });

  it('escolher só a 1ª posição em tudo gera alerta de autoimagem e baixa certeza', () => {
    const a: Answers = {};
    for (const q of AP_QUESTIONS) a[q.id] = 1;
    const r = scoreAp(a);
    expect(r.verdict).toBe('inconclusivo');
    const res = buildResult('ap', a, {}, {});
    expect(res.quality.flags.map((f) => f.code)).toContain('autoimagem');
  });
});

describe('validação e qualidade', () => {
  it('rejeita respostas incompletas, fora da faixa ou desconhecidas', () => {
    for (const id of MODULE_IDS) {
      const a = randomAnswers(id, 3);
      expect(validateAnswers(id, a)).toBeNull();
      const first = Object.keys(a)[0];
      const missing = { ...a };
      delete missing[first];
      expect(validateAnswers(id, missing)).not.toBeNull();
      expect(validateAnswers(id, { ...a, [first]: 99 })).not.toBeNull();
      expect(validateAnswers(id, { ...a, intruso: 1 })).not.toBeNull();
      expect(validateAnswers(id, null)).not.toBeNull();
    }
  });

  it('detecta "sempre o mesmo botão" e respostas rápidas demais', () => {
    const items = getItems('mbti');
    const a = randomAnswers('mbti', 11);
    const picks: Record<string, number> = {};
    const times: Record<string, number> = {};
    for (const it of items) {
      picks[it.id] = 0;
      times[it.id] = 400;
    }
    const res = buildResult('mbti', a, picks, times);
    const codes = res.quality.flags.map((f) => f.code);
    expect(codes).toContain('repetitivo');
    expect(codes).toContain('muito-rapido');
    expect(res.quality.level).toBe('baixa');
  });

  it('respostas calmas e variadas não geram alerta', () => {
    const items = getItems('mbti');
    const a = randomAnswers('mbti', 5);
    const picks: Record<string, number> = {};
    const times: Record<string, number> = {};
    items.forEach((it, i) => {
      picks[it.id] = i % 4;
      times[it.id] = 4000 + (i % 5) * 300;
    });
    const res = buildResult('mbti', a, picks, times);
    expect(res.quality.level).toBe('ok');
  });
});
