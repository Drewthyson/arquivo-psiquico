import { describe, expect, it } from 'vitest';
import { chanceText } from '../src/lib/declared';
import { buildResult, getItems } from '../src/lib/modules';
import { escapeXml, summaryData, summarySvg } from '../src/lib/summary-image';
import type { Answers, ModuleId, ResultsMap, StoredResult } from '../src/lib/types';
import { ap, ennea, socio } from './leituras-fixtures';

function stored(module: ModuleId, summary: unknown, extra: Partial<StoredResult> = {}): StoredResult {
  return {
    module,
    version: 'x',
    completedAt: '2026-12-21T10:00:00.000Z',
    summary,
    quality: { level: 'ok', flags: [], medianMs: null },
    answers: {},
    picks: {},
    times: {},
    ...extra,
  } as unknown as StoredResult;
}

function bigfive(value: number): StoredResult {
  const answers: Answers = {};
  for (const it of getItems('bigfive')) answers[it.id] = value;
  const r = buildResult('bigfive', answers, {}, {});
  return { ...r, answers, picks: {}, times: {} } as StoredResult;
}

const THREE: ResultsMap = {
  socionics: stored('socionics', socio([['EII', 0.62], ['LII', 0.2]])) as ResultsMap['socionics'],
  eneagrama: stored('eneagrama', ennea({ 5: 0.5, 4: 0.3 })) as ResultsMap['eneagrama'],
  ap: stored('ap', ap([['VLEF', 0.38], ['VLFE', 0.2]])) as ResultsMap['ap'],
};

describe('summaryData', () => {
  it('ordem e conteúdo dos módulos de tipo', () => {
    const d = summaryData(THREE);
    expect(d.rows.map((r) => r.label)).toEqual(['Sociônica', 'Eneagrama', 'Psicosofia']);
    expect(d.rows[0].value).toBe('EII');
    expect(d.rows[0].chance).toBe(chanceText(0.62));
    expect(d.rows[1].value).toBe('Tipo 5');
    expect(d.rows[1].chance).toBe(chanceText(0.5));
    expect(d.rows[2].value).toBe('VLEF');
    expect(d.rows[2].chance).toBe(chanceText(0.38));
  });

  it('só módulos feitos: só Big Five dá Big Five + SLOAN e nenhuma tensão', () => {
    const d = summaryData({ bigfive: bigfive(5) as ResultsMap['bigfive'] });
    expect(d.rows.map((r) => r.label)).toEqual(['Big Five', 'SLOAN']);
    expect(d.rows[0].value).toMatch(/^O\d+ C\d+ E\d+ A\d+ N\d+$/);
    expect(d.tension).toBeNull();
  });

  it('Sociônica inconclusiva mostra os dois tipos', () => {
    const s = socio([['LSI', 0.3], ['SLI', 0.25]], 'inconclusivo');
    const d = summaryData({ socionics: stored('socionics', s) as ResultsMap['socionics'] });
    expect(d.rows[0].value).toBe('LSI ou SLI?');
  });

  it('SLOAN com x mostra as 2 primeiras possibilidades com %', () => {
    const d = summaryData({ bigfive: bigfive(3) as ResultsMap['bigfive'] });
    const sloan = d.rows.find((r) => r.label === 'SLOAN')!;
    expect(sloan.value).toContain('x');
    expect(sloan.value).toContain(' · ');
    expect(sloan.value).toMatch(/%/);
  });

  it('tensão real da comunidade (INFP + 5) aparece', () => {
    const d = summaryData(THREE);
    expect(d.tension).toBeTruthy();
    expect(d.tension).toMatch(/INFP|Tipo 5/);
  });

  it('com escolha da peça 2: mostra a escolha e risca o oficial', () => {
    const withChoice = {
      ...THREE,
      eneagrama: stored('eneagrama', { ...ennea({ 5: 0.5, 4: 0.3 }), subtype: { code: 'sp5', p: 0.4 } }, {
        choice: { part: 'tipo', code: 'sp4', at: '2026-12-21T11:00:00.000Z', reason: 'segredo do motivo' },
      } as Partial<StoredResult>) as ResultsMap['eneagrama'],
    };
    const d = summaryData(withChoice);
    const row = d.rows[1];
    expect(row.value).toBe('Tipo 4 · sp');
    expect(row.struck).toBe('Tipo 5 · sp');
    expect(row.chance).toBe('escolha sua');
    expect(summarySvg(d, 'h')).not.toContain('segredo do motivo');
  });

  it('com escolha, a tensão (que vem do oficial) some para não contradizer a escolha', () => {
    const d = summaryData({
      ...THREE,
      socionics: stored('socionics', socio([['EII', 0.62], ['LII', 0.2]]), {
        choice: { part: 'tipo', code: 'SLE', at: '2026-12-21T11:00:00.000Z' },
      } as Partial<StoredResult>) as ResultsMap['socionics'],
    });
    expect(d.tension).toBeNull();
  });

  it('Sociônica inconclusiva com escolha risca só o tipo oficial', () => {
    const s = socio([['EII', 0.3], ['LII', 0.25]], 'inconclusivo');
    const d = summaryData({
      socionics: stored('socionics', s, { choice: { part: 'tipo', code: 'LII', at: 'x' } } as Partial<StoredResult>) as ResultsMap['socionics'],
    });
    expect(d.rows[0].struck).toBe('EII');
  });

  it('o risco é desenhado com uma linha própria', () => {
    const svg = summarySvg({ rows: [{ label: 'Sociônica', value: 'LII', struck: 'LSI' }], tension: null }, 'h');
    expect(svg).toContain('data-strike="1"');
  });
});

describe('summarySvg', () => {
  it('sempre tem tamanho, aviso e endereço', () => {
    const svg = summarySvg(summaryData(THREE), 'arquivo-psiquico.vercel.app');
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('width="1080"');
    expect(svg).toContain('height="1350"');
    expect(svg).toContain('não diagnóstico');
    expect(svg).toContain('arquivo-psiquico.vercel.app');
  });

  it('usa a marca e as cores do site', () => {
    const svg = summarySvg(summaryData(THREE), 'h');
    expect(svg).toContain('GATO SOQUETE');
    expect(svg).toContain('ARQUIVO PSÍQUICO');
    expect(svg).toContain('#FFF9EF');
    expect(svg).toContain('#FF752D');
  });

  it('escapa texto', () => {
    const svg = summarySvg({ rows: [{ label: 'A & <B>', value: '"x"' }], tension: "it's" }, 'h');
    expect(svg).toContain('A &amp; &lt;B&gt;');
    expect(svg).toContain('&quot;x&quot;');
    expect(svg).toContain('it&apos;s');
    expect(svg).not.toContain('<B>');
    expect(escapeXml('a&b')).toBe('a&amp;b');
  });

  it('não leva respostas', () => {
    const r = bigfive(4);
    const svg = summarySvg(summaryData({ bigfive: r as ResultsMap['bigfive'] }), 'h');
    for (const id of Object.keys(r.answers).slice(0, 10)) expect(svg).not.toContain(id);
  });
});
