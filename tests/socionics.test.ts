import { describe, expect, it } from 'vitest';
import { SOCIONICS } from '@/lib/data/fichas/socionics';
import { FONTES } from '@/lib/data/fontes';
import { SOCIO_FONTES, SOCIO_ORDER, SOCIO_QUESTIONS } from '@/lib/data/questions/socionics';
import { getItems } from '@/lib/modules';
import { elementWeights, scoreSocionics, SOCIO_VALUES } from '@/lib/scoring/socionics';
import { mulberry32, normalSampler } from '@/lib/scoring/stats';
import { contrast, modelA, mbtiOf, POSITIONS, quadraOf, SOCIO_CODES, SOCIO_ELEMENTS } from '@/lib/socionics';
import type { Answers, SocioElement, SocioHalf } from '@/lib/types';

const HALVES: SocioHalf[] = ['forca', 'valor'];
const byId = new Map(SOCIO_QUESTIONS.map((q) => [q.id, q]));

/** O que o Modelo A prevê para um elemento em cada metade, em desvios. */
function profile(code: string, half: SocioHalf, el: SocioElement): number {
  const p = POSITIONS[modelA(code).indexOf(el)];
  return half === 'forca' ? (p.strength - 2.5) / Math.sqrt(1.25) : p.valued ? 1 : -1;
}

/** Valor contínuo → resposta de 0 a 3. */
const toAnswer = (y: number) => (y > 1 ? 0 : y > 0 ? 1 : y > -1 ? 2 : 3);

function ideal(code: string): Answers {
  return Object.fromEntries(
    SOCIO_QUESTIONS.map((q) => [q.id, toAnswer(0.9 * (profile(code, q.half, q.a.el) - profile(code, q.half, q.b.el)))]),
  );
}

/** Modelo A e quadra de cada tipo, conferidos nas 16 páginas de tipo do sociotype.com em dezembro de 2026. */
const REFERENCE: [code: string, functions: string, quadra: string][] = [
  ['EIE', 'Fe Ni Te Si Ti Se Fi Ne', 'Beta'],
  ['EII', 'Fi Ne Ti Se Te Si Fe Ni', 'Delta'],
  ['ESE', 'Fe Si Te Ni Ti Ne Fi Se', 'Alfa'],
  ['ESI', 'Fi Se Ti Ne Te Ni Fe Si', 'Gama'],
  ['IEE', 'Ne Fi Se Ti Si Te Ni Fe', 'Delta'],
  ['IEI', 'Ni Fe Si Te Se Ti Ne Fi', 'Beta'],
  ['ILE', 'Ne Ti Se Fi Si Fe Ni Te', 'Alfa'],
  ['ILI', 'Ni Te Si Fe Se Fi Ne Ti', 'Gama'],
  ['LIE', 'Te Ni Fe Si Fi Se Ti Ne', 'Gama'],
  ['LII', 'Ti Ne Fi Se Fe Si Te Ni', 'Alfa'],
  ['LSE', 'Te Si Fe Ni Fi Ne Ti Se', 'Delta'],
  ['LSI', 'Ti Se Fi Ne Fe Ni Te Si', 'Beta'],
  ['SEE', 'Se Fi Ne Ti Ni Te Si Fe', 'Gama'],
  ['SEI', 'Si Fe Ni Te Ne Ti Se Fi', 'Alfa'],
  ['SLE', 'Se Ti Ne Fi Ni Fe Si Te', 'Beta'],
  ['SLI', 'Si Te Ni Fe Ne Fi Se Ti', 'Delta'],
];

describe('modelo igual ao da referência', () => {
  it.each(REFERENCE)('%s', (code, functions, quadra) => {
    expect(modelA(code).join(' ')).toBe(functions);
    expect(quadraOf(code)).toBe(quadra);
  });

  it('cobre os 16 tipos', () => {
    expect(REFERENCE.map(([c]) => c).sort()).toEqual([...SOCIO_CODES].sort());
  });
});

describe('Modelo A', () => {
  it('põe os elementos nas posições conhecidas', () => {
    expect(modelA('LSI')).toEqual(['Ti', 'Se', 'Fi', 'Ne', 'Fe', 'Ni', 'Te', 'Si']);
    expect(modelA('SLI')).toEqual(['Si', 'Te', 'Ni', 'Fe', 'Ne', 'Fi', 'Se', 'Ti']);
    expect(modelA('LII')).toEqual(['Ti', 'Ne', 'Fi', 'Se', 'Fe', 'Si', 'Te', 'Ni']);
  });

  it('é equilibrado: cada elemento ocupa cada posição em exatamente 2 dos 16 tipos', () => {
    expect(SOCIO_CODES).toHaveLength(16);
    for (const el of SOCIO_ELEMENTS) {
      for (let i = 0; i < 8; i++) expect(SOCIO_CODES.filter((c) => modelA(c)[i] === el)).toHaveLength(2);
    }
  });

  it('concorda com as fichas do acervo', () => {
    for (const s of SOCIONICS) {
      expect(modelA(s.code).slice(0, 2)).toEqual([s.base, s.creative]);
      expect(quadraOf(s.code)).toBe(s.quadra);
    }
    expect(mbtiOf('LSI')).toBe('ISTP');
    expect(mbtiOf('SLI')).toBe('ISTJ');
  });

  it('diz onde dois tipos diferem mais, do maior para o menor', () => {
    const diff = contrast('LSI', 'SLI');
    expect(diff.length).toBeGreaterThan(0);
    expect(diff.length).toBeLessThanOrEqual(3);
    for (const d of diff) expect(d.a).not.toBe(d.b);
    expect(contrast('LSI', 'LSI')).toEqual([]);
  });
});

describe('perguntas da Sociônica', () => {
  const excluded: Record<SocioHalf, string[]> = {
    forca: ['Fe-Ne', 'Ni-Ti', 'Se-Te', 'Fi-Si'],
    valor: ['Fe-Ti', 'Fi-Te', 'Ne-Si', 'Ni-Se'],
  };

  it.each(HALVES)('metade %s: cada elemento 6 vezes, 3 de cada lado, contra elementos diferentes', (half) => {
    const qs = SOCIO_QUESTIONS.filter((q) => q.half === half);
    expect(qs).toHaveLength(24);
    for (const el of SOCIO_ELEMENTS) {
      const as = qs.filter((q) => q.a.el === el);
      const bs = qs.filter((q) => q.b.el === el);
      expect([el, as.length, bs.length]).toEqual([el, 3, 3]);
      expect(new Set([...as.map((q) => q.b.el), ...bs.map((q) => q.a.el)]).size).toBe(6);
    }
    const pairs = qs.map((q) => [q.a.el, q.b.el].sort().join('-'));
    for (const p of excluded[half]) expect(pairs).not.toContain(p);
  });

  it('tem frases únicas, de tamanho parecido, sem jargão e sem flexão de gênero', () => {
    const texts = SOCIO_QUESTIONS.flatMap((q) => [q.a.text, q.b.text]);
    expect(new Set(texts).size).toBe(96);
    expect(new Set(SOCIO_QUESTIONS.map((q) => q.id)).size).toBe(48);
    for (const q of SOCIO_QUESTIONS) {
      expect([q.id, Math.abs(q.a.text.length - q.b.text.length) <= 16]).toEqual([q.id, true]);
      expect([q.id, Math.max(q.a.text.length, q.b.text.length) <= 72]).toEqual([q.id, true]);
      expect(q.prompt).toMatch(q.half === 'forca' ? /sai mais fácil…$/ : /pesa mais…$/);
    }
    const all = [...texts, ...SOCIO_QUESTIONS.map((q) => q.prompt)].join(' ');
    expect(all).not.toMatch(/intuição|sensação|lógic|étic|introver|extrover|\bfunção\b|quadra/i);
    expect(all).not.toMatch(/\b(tranquil|calad|sozinh|organizad|cansad|animad|preparad)[oa]\b/i);
  });

  it('“sai mais fácil” fala do que a pessoa faz, e não do que é gostoso', () => {
    // Quem só gosta de conforto, sem ter jeito para isso, marcaria a frase mesmo assim.
    for (const q of SOCIO_QUESTIONS.filter((x) => x.half === 'forca')) {
      expect([q.id, `${q.prompt} ${q.a.text} ${q.b.text}`]).toEqual([q.id, expect.not.stringMatching(/gostos|agradáve|prazer|delíci|dia livre/i)]);
    }
  });

  it('a força (Se) aparece como iniciativa e coragem, e não como dobrar os outros', () => {
    // Se só soa como briga, quem tem Se forte foge da própria frase, e SLE e SEE quase não saem.
    const texts = SOCIO_QUESTIONS.flatMap((q) => [q.a, q.b]).filter((x) => x.el === 'Se').map((x) => x.text);
    expect(texts).toHaveLength(12);
    for (const t of texts) expect(t).not.toMatch(/\bceder\b|cobrar|\bimpor\b|obrigar|mostrar firmeza/i);
  });

  it('Si é corpo e ambiente, e não a memória e o costume do MBTI', () => {
    const texts = SOCIO_QUESTIONS.flatMap((q) => [q.a, q.b]).filter((x) => x.el === 'Si').map((x) => x.text);
    expect(texts).toHaveLength(12);
    for (const t of texts) expect(t).not.toMatch(/lembra|memória|costume|tradição|rotina|de sempre|antigament/i);
  });

  it('as fontes das perguntas existem na bibliografia', () => {
    const ids = FONTES.map((f) => f.id);
    expect(SOCIO_FONTES.length).toBeGreaterThan(0);
    for (const id of SOCIO_FONTES) expect(ids).toContain(id);
  });

  it('cada pergunta do questionário sabe de que metade é', () => {
    for (const item of getItems('socionics')) {
      expect(item).toMatchObject({ kind: 'bipolar', half: byId.get(item.id)!.half });
    }
  });

  it('nenhum elemento fica quase sempre com a frase mais longa', () => {
    for (const el of SOCIO_ELEMENTS) {
      const longer = SOCIO_QUESTIONS.filter((q) => {
        const d = q.a.text.length - q.b.text.length;
        return (q.a.el === el && d > 0) || (q.b.el === el && d < 0);
      }).length;
      expect([el, longer >= 2 && longer <= 10]).toEqual([el, true]);
    }
  });

  it('a ordem alterna as metades e não repete elemento em perguntas seguidas', () => {
    expect([...SOCIO_ORDER].sort()).toEqual(SOCIO_QUESTIONS.map((q) => q.id).sort());
    for (let i = 1; i < SOCIO_ORDER.length; i++) {
      const p = byId.get(SOCIO_ORDER[i - 1])!;
      const q = byId.get(SOCIO_ORDER[i])!;
      expect(p.half).not.toBe(q.half);
      expect([p.a.el, p.b.el].some((e) => e === q.a.el || e === q.b.el)).toBe(false);
    }
  });
});

describe('cálculo da Sociônica', () => {
  it('reconhece a resposta típica de cada um dos 16 tipos', () => {
    for (const code of SOCIO_CODES) {
      const s = scoreSocionics(ideal(code));
      expect([code, s.top]).toEqual([code, code]);
      expect(s.verdict).not.toBe('inconclusivo');
      expect(s.topP).toBeLessThan(1);
      expect(s.ranking).toHaveLength(16);
      expect(s.ranking.reduce((t, r) => t + r.p, 0)).toBeCloseTo(1, 2);
    }
  });

  it('inverte força e valor quando as respostas são espelhadas', () => {
    const a = ideal('EIE');
    const mirrored = Object.fromEntries(Object.entries(a).map(([k, v]) => [k, 3 - v]));
    const s = scoreSocionics(a);
    const m = scoreSocionics(mirrored);
    for (const el of SOCIO_ELEMENTS) {
      expect(m.elements[el].strength).toBeCloseTo(-s.elements[el].strength, 6);
      expect(m.elements[el].value).toBeCloseTo(-s.elements[el].value, 6);
    }
  });

  it('respostas ao acaso não têm tipo favorito e quase sempre são inconclusivas', () => {
    const rng = mulberry32(7);
    const tops: Record<string, number> = {};
    let open = 0;
    const N = 4000;
    for (let i = 0; i < N; i++) {
      const s = scoreSocionics(Object.fromEntries(SOCIO_QUESTIONS.map((q) => [q.id, Math.floor(rng() * 4)])));
      tops[s.top] = (tops[s.top] ?? 0) + 1;
      if (s.verdict === 'inconclusivo') open++;
    }
    for (const c of SOCIO_CODES) {
      const share = (tops[c] ?? 0) / N;
      expect([c, share > 0.04 && share < 0.09]).toEqual([c, true]);
    }
    expect(open / N).toBeGreaterThan(0.8);
  });

  /**
   * Pessoas simuladas segundo o modelo, com intensidades variadas. `pull` é a atração de cada pergunta pela frase A.
   * `gain` é o jeito de responder: 1 usa a escala toda; muito alto marca sempre "com certeza", com as mesmas preferências.
   */
  function simulate(pull: Record<string, number>, calibrated: boolean, people = 1600, gain = 1) {
    const rng = mulberry32(21);
    const normal = normalSampler(rng);
    const crowd = Array.from({ length: people }, (_, i) => {
      const code = SOCIO_CODES[i % 16];
      const k = 0.1 + 0.5 * rng();
      const own = Object.fromEntries(
        HALVES.map((h) => [h, Object.fromEntries(SOCIO_ELEMENTS.map((e) => [e, Math.sqrt(0.12) * normal()]))]),
      );
      const answers: Answers = {};
      for (const q of SOCIO_QUESTIONS) {
        const signal = k * (profile(code, q.half, q.a.el) - profile(code, q.half, q.b.el));
        const drift = own[q.half][q.a.el] - own[q.half][q.b.el];
        answers[q.id] = toAnswer(gain * (signal + drift + (pull[q.id] ?? 0) + Math.sqrt(0.75) * normal()));
      }
      return { code, answers };
    });
    const offsets = Object.fromEntries(
      SOCIO_QUESTIONS.map((q) => [q.id, crowd.reduce((t, c) => t + SOCIO_VALUES[c.answers[q.id]], 0) / people]),
    );
    let hit = 0;
    let sum = 0;
    const clear = { n: 0, hit: 0 };
    const tops: Record<string, number> = {};
    for (const c of crowd) {
      const s = scoreSocionics(c.answers, calibrated ? { n: people, offsets } : null);
      const ok = s.top === c.code;
      if (ok) hit++;
      if (s.verdict === 'claro') {
        clear.n++;
        if (ok) clear.hit++;
      }
      sum += s.topP;
      tops[s.top] = (tops[s.top] ?? 0) + 1;
    }
    return {
      accuracy: hit / people,
      confidence: sum / people,
      clearAccuracy: clear.hit / clear.n,
      mostCommon: Math.max(...Object.values(tops)) / people,
    };
  }

  it('acerta mais de 60% das pessoas simuladas, e a chance mostrada não passa do acerto', () => {
    const r = simulate({}, false);
    expect(r.accuracy).toBeGreaterThan(0.6);
    expect(r.confidence).toBeLessThanOrEqual(r.accuracy + 0.02);
    expect(r.accuracy - r.confidence).toBeLessThan(0.1);
    expect(r.clearAccuracy).toBeGreaterThan(0.88);
  });

  it.each([2, 1000])('usar mais as pontas da escala não infla a chance (%s vezes)', (gain) => {
    const r = simulate({}, false, 1600, gain);
    expect(r.accuracy).toBeGreaterThan(0.58);
    expect(r.confidence).toBeLessThanOrEqual(r.accuracy + 0.02);
    expect(r.clearAccuracy).toBeGreaterThan(0.87);
  });

  it('com as pontas e a calibração ligadas, a chance também não infla', () => {
    const normal = normalSampler(mulberry32(5));
    const pull = Object.fromEntries(SOCIO_QUESTIONS.map((q) => [q.id, 0.5 * normal()]));
    const r = simulate(pull, true, 1600, 1000);
    expect(r.confidence).toBeLessThanOrEqual(r.accuracy + 0.02);
  });

  it('marcar “com certeza” ao acaso quase nunca dá um tipo claro', () => {
    const rng = mulberry32(3);
    const N = 2000;
    let clear = 0;
    for (let i = 0; i < N; i++) {
      const s = scoreSocionics(Object.fromEntries(SOCIO_QUESTIONS.map((q) => [q.id, rng() < 0.5 ? 0 : 3])));
      if (s.verdict === 'claro') clear++;
    }
    expect(clear / N).toBeLessThan(0.02);
  });

  it('com frases soltas atraentes, ainda acerta sem calibrar', () => {
    const normal = normalSampler(mulberry32(5));
    const pull = Object.fromEntries(SOCIO_QUESTIONS.map((q) => [q.id, 0.5 * normal()]));
    expect(simulate(pull, false).accuracy).toBeGreaterThan(0.55);
  });

  it('com uma função inteira atraente, a calibração desfaz o tipo favorito', () => {
    // O que derrubou o teste antigo: as frases de Ti e Se soarem bem mais sensatas para todo mundo.
    const charm = (el: SocioElement) => (el === 'Ti' || el === 'Se' ? 0.9 : 0);
    const pull = Object.fromEntries(SOCIO_QUESTIONS.map((q) => [q.id, charm(q.a.el) - charm(q.b.el)]));
    const raw = simulate(pull, false);
    const fixed = simulate(pull, true);
    expect(raw.mostCommon).toBeGreaterThan(0.15);
    expect(fixed.mostCommon).toBeLessThan(0.1);
    expect(fixed.accuracy - raw.accuracy).toBeGreaterThan(0.05);
  });

  it('guarda o desconto que usou', () => {
    const cal = { n: 120, offsets: Object.fromEntries(SOCIO_QUESTIONS.map((q) => [q.id, 0.2])) };
    expect(scoreSocionics(ideal('ILE'), cal).calibration).toEqual(cal);
    expect(scoreSocionics(ideal('ILE')).calibration).toBeNull();
  });

  it('o peso dos elementos segue o Modelo A', () => {
    const w = elementWeights('LSI', 'valor');
    expect(w.Ti).toBeGreaterThan(0);
    expect(w.Te).toBeLessThan(0);
    expect(elementWeights('LSI', 'forca').Ti).toBeGreaterThan(elementWeights('LSI', 'forca').Se);
  });
});
