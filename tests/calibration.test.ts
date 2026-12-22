import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CALIBRATION_MIN, calibrationFromMeans, calibrationFromRows, parseCalibration } from '../src/lib/calibration';
import { officialCode, previewResult, sanitizeContestFields, withChoice, withRevision } from '../src/lib/contest';
import { SOCIO_QUESTIONS } from '../src/lib/data/questions/socionics';
import { buildResult, MODULES } from '../src/lib/modules';
import { prepareShare } from '../src/lib/share';
import type { SocioCalibration, StoredResult } from '../src/lib/types';
import { ENNEA_SP8, idealAnswers, LSI_ANSWERS, SOCIO_LSI, T0, T1 } from './contest-fixtures';

const ids = SOCIO_QUESTIONS.map((q) => q.id);
const flat = (v: number) => Object.fromEntries(ids.map((id) => [id, v]));
/** Frases ímpares e pares com atrações opostas. */
const biased = calibrationFromMeans(400, Object.fromEntries(ids.map((id, i) => [id, i % 2 ? 0.9 : -0.9])))!;

describe('desconto da calibração', () => {
  it('só existe a partir de 100 pessoas', () => {
    expect(CALIBRATION_MIN).toBe(100);
    expect(calibrationFromMeans(99, flat(0.5))).toBeNull();
    expect(calibrationFromMeans(100, flat(0.5))).not.toBeNull();
  });

  it('encolhe a média com pouca gente e se aproxima dela com muita', () => {
    expect(calibrationFromMeans(100, flat(0.6))!.offsets.sf01).toBeCloseTo(0.4, 6);
    expect(calibrationFromMeans(5000, flat(0.6))!.offsets.sf01).toBeCloseTo(0.594, 3);
  });

  it('nunca passa de 1 para nenhum lado', () => {
    expect(calibrationFromMeans(5000, flat(1.5))!.offsets.sf01).toBe(1);
    expect(calibrationFromMeans(5000, flat(-1.5))!.offsets.sf01).toBe(-1);
  });

  it('pergunta faltando ou média inválida: sem calibração', () => {
    const { sf01: _first, ...rest } = flat(0.2);
    expect(calibrationFromMeans(200, rest)).toBeNull();
    expect(calibrationFromMeans(200, { ...flat(0.2), sf01: Number.NaN })).toBeNull();
  });
});

describe('linhas do banco', () => {
  const rows = (n: number) => ids.map((item) => ({ item, n, mean: 0.3 }));

  it('usa o menor número de respostas entre as perguntas', () => {
    const r = rows(150);
    r[3].n = 120;
    expect(calibrationFromRows(r)!.n).toBe(120);
    r[3].n = 80;
    expect(calibrationFromRows(r)).toBeNull();
  });

  it('banco vazio ou formato estranho: sem calibração', () => {
    for (const raw of [[], null, 'x', [null], [{ item: 'sf01' }]]) expect(calibrationFromRows(raw)).toBeNull();
  });

  it('a consulta do banco olha só a versão atual do teste', () => {
    const sql = readFileSync('supabase/schema.sql', 'utf8');
    expect(sql).toContain(`= '${MODULES.socionics.version}'`);
  });
});

describe('calibração lida do navegador ou da rede', () => {
  const good = { n: 200, offsets: flat(0.1) };

  it('aceita uma correta', () => {
    expect(parseCalibration(good)).toEqual(good);
  });

  it.each([
    ['nada', null],
    ['texto', 'x'],
    ['gente de menos', { ...good, n: 99 }],
    ['número quebrado', { ...good, n: 120.5 }],
    ['pergunta desconhecida', { ...good, offsets: { ...good.offsets, zz: 0 } }],
    ['desconto que não é número', { ...good, offsets: { ...good.offsets, sf01: '0.1' } }],
    ['desconto grande demais', { ...good, offsets: { ...good.offsets, sf01: 1.2 } }],
    ['sem descontos', { n: 200 }],
  ])('recusa: %s', (_name, raw) => {
    expect(parseCalibration(raw)).toBeNull();
  });

  it('recusa pergunta faltando', () => {
    const { sf01: _first, ...offsets } = good.offsets;
    expect(parseCalibration({ n: 200, offsets })).toBeNull();
  });
});

describe('resultado calibrado', () => {
  const calibrated = {
    ...buildResult('socionics', LSI_ANSWERS, SOCIO_LSI.picks, SOCIO_LSI.times, T0, biased),
    answers: LSI_ANSWERS,
    picks: SOCIO_LSI.picks,
    times: SOCIO_LSI.times,
  } as StoredResult<'socionics'>;

  it('muda as chances e guarda com quantas pessoas foi feito', () => {
    expect(calibrated.summary.calibration!.n).toBe(400);
    expect(calibrated.summary.ranking).not.toEqual(SOCIO_LSI.summary.ranking);
  });

  it('não afeta os outros testes', () => {
    const { answers, picks, times } = ENNEA_SP8;
    expect(buildResult('eneagrama', answers, picks, times, T0, biased)).toEqual(
      buildResult('eneagrama', answers, picks, times, T0),
    );
  });

  it('prévia e revisão usam a calibração do resultado', () => {
    const edits = { [ids[0]]: 3 - LSI_ANSWERS[ids[0]] };
    expect(previewResult(calibrated, edits).summary.calibration).toEqual(biased);
    expect(withRevision(calibrated, edits, T1).result.summary.calibration).toEqual(biased);
  });

  it('escolha igual ao tipo que a calibração passou a dar deixa de ser escolha', () => {
    // Descontando exatamente as respostas de LSI menos as de SLE, quem respondeu LSI passa a dar outro tipo.
    const shift = Object.fromEntries(ids.map((id) => [id, idealAnswers('SLE')[id] - LSI_ANSWERS[id]]));
    const cal: SocioCalibration = { n: 400, offsets: shift as Record<string, number> };
    const now = officialCode({ ...calibrated, ...buildResult('socionics', LSI_ANSWERS, {}, {}, T0, cal) });
    expect(now).not.toBe('LSI');
    const chosen = withChoice(SOCIO_LSI, 'tipo', now, '', T0)!;
    expect(sanitizeContestFields('socionics', chosen, LSI_ANSWERS).choice).toBeDefined();
    expect(sanitizeContestFields('socionics', chosen, LSI_ANSWERS, cal).choice).toBeUndefined();
  });

  it('o link usa a calibração do servidor e ignora a que veio do navegador', () => {
    const body = { modules: { socionics: { answers: LSI_ANSWERS, summary: { calibration: biased }, calibration: biased } } };
    const none = prepareShare(body);
    expect(none.ok && none.value.modules.socionics!.summary.calibration).toBeNull();
    const server = calibrationFromMeans(150, flat(0.1))!;
    const out = prepareShare(body, Date.now(), server);
    expect(out.ok && out.value.modules.socionics!.summary.calibration).toEqual(server);
  });
});

describe('calibração guardada no navegador', () => {
  beforeEach(() => vi.unstubAllGlobals());

  async function fresh() {
    vi.resetModules();
    const m = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        get length() {
          return m.size;
        },
        key: (i: number) => [...m.keys()][i] ?? null,
        getItem: (k: string) => m.get(k) ?? null,
        setItem: (k: string, v: string) => void m.set(k, String(v)),
        removeItem: (k: string) => void m.delete(k),
      },
    });
    return { m, storage: await import('../src/lib/storage') };
  }

  it('vale para o que já estava salvo, e some quando o servidor diz que não há', async () => {
    const { storage } = await fresh();
    storage.saveResult(SOCIO_LSI);
    expect(storage.loadVerifiedResults().socionics!.summary.calibration).toBeNull();
    expect(storage.saveCalibration(biased)).toBe(true);
    expect(storage.saveCalibration(biased)).toBe(false); // nada mudou
    expect(storage.loadVerifiedResults().socionics!.summary.calibration).toEqual(biased);
    expect(storage.saveCalibration(null)).toBe(true);
    expect(storage.loadVerifiedResults().socionics!.summary.calibration).toBeNull();
  });

  it('guardada com defeito é ignorada', async () => {
    const { m, storage } = await fresh();
    storage.saveResult(SOCIO_LSI);
    storage.saveCalibration(biased);
    const key = [...m.keys()].find((k) => k.includes('calibr'))!;
    m.set(key, JSON.stringify({ n: 500, offsets: { sf01: 99 } }));
    expect(storage.loadVerifiedResults().socionics!.summary.calibration).toBeNull();
    expect(storage.loadVerifiedResults().socionics!.summary.top).toBe('LSI');
  });
});
