import { describe, expect, it } from 'vitest';
import { parseContest } from '../src/lib/contests';

const base = { module: 'socionics', part: 'tipo', official: 'LSI', chosen: 'EII', revised: 2 };

describe('parseContest', () => {
  it('aceita um corpo válido', () => {
    expect(parseContest(base)).toEqual({
      ok: true,
      row: { module: 'socionics', part: 'tipo', official_code: 'LSI', chosen_code: 'EII', revised_count: 2 },
    });
  });

  it('aceita Eneagrama com código completo', () => {
    const res = parseContest({ module: 'eneagrama', part: 'tipo', official: 'sp8', chosen: 'sp7', revised: 0 });
    expect(res.ok).toBe(true);
  });

  it('recusa o Big Five e módulos desconhecidos', () => {
    expect(parseContest({ ...base, module: 'bigfive' }).ok).toBe(false);
    expect(parseContest({ ...base, module: 'tarot' }).ok).toBe(false);
    expect(parseContest(null).ok).toBe(false);
  });

  it('recusa códigos iguais ou fora das opções', () => {
    expect(parseContest({ ...base, chosen: 'LSI' }).ok).toBe(false);
    expect(parseContest({ ...base, chosen: 'XXXX' }).ok).toBe(false);
    expect(parseContest({ ...base, official: 'IS' }).ok).toBe(false);
    expect(parseContest({ module: 'eneagrama', part: 'tipo', official: '8', chosen: 'sp7', revised: 0 }).ok).toBe(false);
  });

  it('recusa parte inválida para o módulo', () => {
    expect(parseContest({ ...base, part: 'ordem' }).ok).toBe(false);
    expect(parseContest({ ...base, part: 'XY' }).ok).toBe(false);
  });

  it('recusa revisões negativas, fracionárias ou acima do número de itens', () => {
    expect(parseContest({ ...base, revised: -1 }).ok).toBe(false);
    expect(parseContest({ ...base, revised: 1.5 }).ok).toBe(false);
    expect(parseContest({ ...base, revised: '2' }).ok).toBe(false);
    expect(parseContest({ ...base, revised: 100000 }).ok).toBe(false);
  });

  it('nunca leva o motivo nem outras chaves', () => {
    const res = parseContest({ ...base, reason: 'texto privado', extra: 1 });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(Object.keys(res.row).sort()).toEqual(
      ['chosen_code', 'module', 'official_code', 'part', 'revised_count'],
    );
    expect(JSON.stringify(res.row)).not.toContain('privado');
  });
});
