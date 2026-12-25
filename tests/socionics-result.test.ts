import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CrossCheck } from '../src/components/results/ModuleResults';
import { SocionicsResult } from '../src/components/results/SocionicsResult';
import { getResultLabels } from '../src/lib/data/labels';
import { exampleResults } from '../src/lib/example';
import { leituraSummaries } from '../src/lib/leituras';
import { letterChances, mbtiEquivalent, modelA } from '../src/lib/socionics';
import type { SocionicsSummary, StoredResult } from '../src/lib/types';
import { SOCIO_LSI } from './contest-fixtures';
import { socio } from './leituras-fixtures';

const labels = getResultLabels();
const html = (s: SocionicsSummary) => renderToStaticMarkup(createElement(SocionicsResult, { s, labels }));
const text = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('tela do resultado da Sociônica', () => {
  const t = text(html(SOCIO_LSI.summary));

  it('mostra tipo, quadra, equivalente e selo D', () => {
    expect(t).toContain('LSI');
    expect(t).toContain('Maxim Gorki');
    expect(t).toContain('Quadra Beta');
    expect(t).toContain('ISTP no MBTI');
    expect(t).toMatch(/selo D/);
  });

  it('mostra as 8 funções nas posições do Modelo A, em 4 blocos', () => {
    const h = html(SOCIO_LSI.summary);
    expect(h.match(/class="socio-block"/g)).toHaveLength(4);
    expect(h.match(/class="socio-fn"/g)).toHaveLength(8);
    modelA('LSI').forEach((el, i) => {
      const at = t.indexOf(`${i + 1}. `, t.indexOf('As 8 funções'));
      expect(t.slice(at, at + 60), el).toContain(`(${el})`);
    });
  });

  it('avisa que não está calibrado e, depois, com quantas pessoas', () => {
    expect(t).toContain('ainda sem calibração');
    const c = text(html({ ...SOCIO_LSI.summary, calibration: { n: 132, offsets: {} } }));
    expect(c).not.toContain('ainda sem calibração');
    expect(c).toContain('132 pessoas');
  });

  it('com dois tipos próximos, mostra os dois e o que os separa', () => {
    const c = text(html(socio([['LSI', 0.4], ['SLI', 0.35], ['ESI', 0.05]], 'inconclusivo')));
    expect(c).toContain('LSI ou SLI?');
    expect(c).toContain('o que separa os dois');
    expect(c).toContain('Comparar com SLI');
    // O equivalente aparece para os dois, e não só para o primeiro.
    expect(c).toContain('ISTP no MBTI');
    expect(c).toContain('ISTJ no MBTI');
    expect(t).not.toContain('o que separa os dois'); // resultado claro não precisa
  });

  it('nunca mostra 0% nem 100%', () => {
    const c = text(html(socio([['LSI', 0.9999], ['SLI', 0.00001], ['ESI', 0]], 'claro')));
    expect(c).not.toMatch(/(^|[^\d,>])(0|100)%/);
  });
});

describe('equivalente do MBTI', () => {
  it('entra nas leituras e na comparação com o Big Five', () => {
    expect(mbtiEquivalent(SOCIO_LSI.summary)).toMatchObject({ top: 'ISTP', topP: SOCIO_LSI.summary.topP });
    expect(leituraSummaries({ socionics: SOCIO_LSI }).mbti!.top).toBe('ISTP');
    expect(leituraSummaries({}).mbti).toBeUndefined();
  });

  it('a chance de cada letra soma os tipos', () => {
    const l = letterChances(socio([['LSI', 0.5], ['SLI', 0.3], ['IEI', 0.2]]));
    const p = Object.fromEntries(l.map((x) => [x.axis, x.pFirst]));
    expect(p.EI).toBeCloseTo(0, 6);
    expect(p.SN).toBeCloseTo(0.8, 6);
    expect(p.TF).toBeCloseTo(0.8, 6);
    expect(p.JP).toBeCloseTo(0.5, 6); // SLI = ISTJ e IEI = INFJ
  });

  it('a comparação diz que é aproximada', () => {
    const r = exampleResults();
    const c = text(
      renderToStaticMarkup(
        createElement(CrossCheck, { socionics: r.socionics!.summary, bigfive: r.bigfive!.summary }),
      ),
    );
    expect(c).toContain('aproximada');
    expect(c).toContain('selo D');
    expect(c).not.toMatch(/undefined|NaN|\(0%\)|\(100%\)/);
  });
});

describe('resultados do teste antigo de MBTI', () => {
  beforeEach(() => vi.unstubAllGlobals());

  async function withSaved(raw: Record<string, unknown>) {
    vi.resetModules();
    const m = new Map<string, string>(Object.entries(raw).map(([k, v]) => [`arquivo-psiquico:v2:${k}`, JSON.stringify(v)]));
    const ls = {
      get length() {
        return m.size;
      },
      key: (i: number) => [...m.keys()][i] ?? null,
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, String(v)),
      removeItem: (k: string) => void m.delete(k),
      clear: () => m.clear(),
    };
    vi.stubGlobal('window', { localStorage: ls });
    return import('../src/lib/storage');
  }
  const old = { module: 'mbti', version: 'mbti-1', completedAt: '2026-12-01T00:00:00Z', answers: { ei1: 0 }, summary: {} };

  it('no navegador: são ignorados, os outros continuam, e o site sabe avisar', async () => {
    const ap = exampleResults().ap as StoredResult;
    const storage = await withSaved({ results: { mbti: old, ap }, 'progress:mbti': { module: 'mbti', answers: { ei1: 0 } } });
    expect(Object.keys(storage.loadVerifiedResults())).toEqual(['ap']);
    expect(storage.retiredResults()).toEqual(['MBTI']);
    expect(storage.loadProgress('socionics')).toBeNull();
  });

  it('de uma versão anterior do teste: some da lista, e o site sabe avisar', async () => {
    const { ap, socionics } = exampleResults();
    const antigo = { ...socionics, version: 'socionica-3' };
    const storage = await withSaved({ results: { socionics: antigo, ap, mbti: old } });
    expect(Object.keys(storage.loadVerifiedResults())).toEqual(['ap']);
    expect(storage.outdatedResults()).toEqual(['socionics']);
    storage.saveResult(socionics as StoredResult);
    expect(storage.outdatedResults()).toEqual([]);
  });

  it('num arquivo exportado: importa o resto e diz o que ficou de fora', async () => {
    const storage = await withSaved({});
    const file = { app: 'arquivo-psiquico', format: 2, results: { mbti: old, ap: exampleResults().ap } };
    const out = storage.importResults(JSON.stringify(file));
    expect(out.imported).toEqual(['ap']);
    expect(out.skipped).toEqual(['MBTI (este teste saiu do site)']);
    expect(storage.retiredResults()).toEqual([]);
  });
});
