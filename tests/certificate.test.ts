import { describe, expect, it } from 'vitest';
import {
  ANONYMOUS,
  certificateAlt,
  certificateDate,
  certificateRows,
  certificateUnlocked,
  cleanNickname,
} from '../src/lib/certificate';
import { exampleResults } from '../src/lib/example';
import type { ResultsMap, StoredResult } from '../src/lib/types';
import { ap, ennea, socio } from './leituras-fixtures';

const FULL = exampleResults();

/** Troca o resumo (e o que mais for preciso) de um módulo do exemplo. */
function patch(id: 'socionics' | 'eneagrama' | 'ap', summary: unknown, extra: Partial<StoredResult> = {}): ResultsMap {
  return { ...FULL, [id]: { ...FULL[id], summary, ...extra } } as ResultsMap;
}
const valueOf = (r: ResultsMap, label: string) => certificateRows(r).find((x) => x.label === label)?.value;

describe('liberação do certificado', () => {
  it('só com os quatro resultados', () => {
    expect(certificateUnlocked({})).toBe(false);
    const { ap: _ap, ...three } = FULL;
    expect(certificateUnlocked(three)).toBe(false);
    // O resultado do teste antigo de MBTI não vale no lugar do novo.
    const { socionics: _socio, ...old } = FULL;
    expect(certificateUnlocked({ ...old, mbti: FULL.socionics } as ResultsMap)).toBe(false);
    expect(certificateUnlocked(FULL)).toBe(true);
  });

  it('a data é a do teste concluído por último', () => {
    const r = {
      ...FULL,
      bigfive: { ...FULL.bigfive!, completedAt: '2026-12-20T15:00:00.000Z' },
      socionics: { ...FULL.socionics!, completedAt: '2026-12-22T15:00:00.000Z' },
      eneagrama: { ...FULL.eneagrama!, completedAt: '2026-12-21T15:00:00.000Z' },
      ap: { ...FULL.ap!, completedAt: '2026-12-19T15:00:00.000Z' },
    } as ResultsMap;
    expect(certificateDate(r)).toBe('22/12/2026');
  });
});

describe('resultados no certificado', () => {
  it('na ordem do site, com o código dos cinco fatores', () => {
    const rows = certificateRows(FULL);
    expect(rows.map((r) => r.label)).toEqual(['Big Five', 'Eneagrama', 'Sociônica', 'Psicosofia']);
    expect(rows[0].value).toMatch(/^O\d+ C\d+ E\d+ A\d+ N\d+$/);
  });

  it('dúvida aparece como dúvida', () => {
    const m = socio([['LSI', 0.3], ['SLI', 0.25]], 'inconclusivo');
    expect(valueOf(patch('socionics', m), 'Sociônica')).toBe('LSI ou SLI?');
    const e = { ...ennea({ 5: 0.35, 4: 0.33 }), verdict: 'inconclusivo' };
    expect(valueOf(patch('eneagrama', e), 'Eneagrama')).toBe('Tipo 5 ou 4?');
    const a = {
      ...ap([
        ['VLEF', 0.2],
        ['VLFE', 0.19],
      ]),
      verdict: 'inconclusivo',
    };
    expect(valueOf(patch('ap', a), 'Psicosofia')).toBe('VLEF?');
  });

  it('a leitura escolhida pela pessoa vale, e diz que é escolha', () => {
    const r = patch('socionics', socio([['EII', 0.6], ['LII', 0.2]]), {
      choice: { part: 'tipo', code: 'LII', at: 'x', reason: 'segredo' },
    } as Partial<StoredResult>);
    expect(valueOf(r, 'Sociônica')).toBe('LII · escolha sua');
    expect(JSON.stringify(certificateRows(r))).not.toContain('segredo');
  });
});

describe('apelido', () => {
  it('vazio ou só espaços vira anônimo', () => {
    expect(cleanNickname('')).toBe(ANONYMOUS);
    expect(cleanNickname(' \n  ')).toBe(ANONYMOUS);
    expect(ANONYMOUS).toBe('Gato anônimo');
  });

  it('junta espaços e corta em 28 sem partir emoji', () => {
    expect(cleanNickname('  Nina   Souza ')).toBe('Nina Souza');
    expect(cleanNickname('a'.repeat(40))).toBe('a'.repeat(28));
    expect(cleanNickname('a'.repeat(27) + '🐱🐱')).toBe('a'.repeat(27) + '🐱');
    const family = '👩‍👩‍👧';
    expect(cleanNickname('a'.repeat(27) + family + 'b')).toBe('a'.repeat(27) + family);
  });
});

describe('descrição acessível', () => {
  const rows = [{ label: 'Sociônica', value: 'LII' }];
  it('com resultados', () => {
    expect(certificateAlt({ name: 'Nina', date: '22/12/2026', rows, hide: false })).toContain('Sociônica: LII');
  });
  it('ocultar tira todos os valores', () => {
    const alt = certificateAlt({ name: 'Nina', date: '22/12/2026', rows, hide: true });
    expect(alt).toContain('Nina');
    expect(alt).toContain('Resultados ocultos');
    expect(alt).not.toContain('INTP');
  });
});
