import { describe, expect, it } from 'vitest';
import { getItems } from '@/lib/modules';
import { randomId, randomToken, safeEqualHex, sha256 } from '@/lib/server/api';
import { DELETE_TOKEN_RE, parseChoices, prepareShare, readSharedModules, resultsInsert, SHARE_ID_RE } from '@/lib/share';
import type { Answers, ModuleId } from '@/lib/types';
import { ENNEA_SP8, SOCIO_LSI, LSI_ANSWERS } from './contest-fixtures';

function fill(id: ModuleId, value: (i: number) => number): Answers {
  return Object.fromEntries(getItems(id).map((it, i) => [it.id, value(i)]));
}

describe('prepareShare', () => {
  const socionics = fill('socionics', (i) => i % 4);
  const bigfive = fill('bigfive', (i) => (i % 5) + 1);

  it('recalcula no servidor e ignora resumos enviados pelo navegador', () => {
    const res = prepareShare({
      consent: false,
      modules: { socionics: { answers: socionics, summary: { top: 'FAKE' }, completedAt: '2026-01-01T00:00:00Z' } },
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.modules.socionics?.summary.top).not.toBe('FAKE');
    expect(res.value.modules.socionics?.summary.ranking).toHaveLength(16);
    expect(res.value.answers).toBeNull();
    expect(res.value.bigfive).toBeNull();
  });

  it('nunca leva o palpite de tipo para o link público', () => {
    const res = prepareShare({ consent: true, modules: { socionics: { answers: socionics, declared: 'EII' } } });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.modules.socionics).toBeDefined();
    expect('declared' in res.value.modules.socionics!).toBe(false);
    expect(JSON.stringify(res.value)).not.toContain('declared');
  });

  it('só guarda respostas e médias com consentimento', () => {
    const res = prepareShare({ consent: true, modules: { bigfive: { answers: bigfive } } });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.answers?.bigfive).toEqual(bigfive);
    expect(Object.keys(res.value.bigfive ?? {})).toHaveLength(5);
  });

  it('rejeita módulos desconhecidos, respostas incompletas e corpo vazio', () => {
    expect(prepareShare(null).ok).toBe(false);
    expect(prepareShare({ modules: {} }).ok).toBe(false);
    expect(prepareShare({ modules: { tarot: { answers: {} } } }).ok).toBe(false);
    expect(prepareShare({ modules: { mbti: { answers: {} } } }).ok).toBe(false); // teste que saiu do site
    const partial = { ...socionics };
    delete partial[Object.keys(partial)[0]];
    expect(prepareShare({ modules: { socionics: { answers: partial } } }).ok).toBe(false);
    expect(prepareShare({ modules: { socionics: { answers: { ...socionics, extra: 1 } } } }).ok).toBe(false);
  });

  it('corrige datas absurdas', () => {
    const now = Date.parse('2026-06-01T12:00:00Z');
    const res = prepareShare({ modules: { socionics: { answers: socionics, completedAt: '2999-01-01' } } }, now);
    expect(res.ok && res.value.modules.socionics?.completedAt).toBe(new Date(now).toISOString());
  });
});

describe('ids e tokens', () => {
  it('gera ids e tokens no formato esperado', () => {
    const ids = new Set(Array.from({ length: 500 }, () => randomId(10)));
    expect(ids.size).toBe(500);
    for (const id of ids) expect(SHARE_ID_RE.test(id)).toBe(true);
    expect(DELETE_TOKEN_RE.test(randomToken())).toBe(true);
  });

  it('compara hashes com segurança', () => {
    const h = sha256('abc');
    expect(safeEqualHex(h, sha256('abc'))).toBe(true);
    expect(safeEqualHex(h, sha256('abd'))).toBe(false);
    expect(safeEqualHex(h, '')).toBe(false);
  });
});

describe('assinatura do link salvo', () => {
  it('não depende da ordem dos módulos', async () => {
    const { sameSignature } = await import('../src/lib/storage');
    const antiga = 'socionics@2026-12-20T10:00:00.000Z|bigfive@2026-12-20T10:10:00.000Z';
    const nova = 'bigfive@2026-12-20T10:10:00.000Z|socionics@2026-12-20T10:00:00.000Z';
    expect(sameSignature(antiga, nova)).toBe(true);
    expect(sameSignature(antiga, 'bigfive@2026-12-21T09:00:00.000Z|socionics@2026-12-20T10:00:00.000Z')).toBe(false);
    expect(sameSignature(antiga, 'socionics@2026-12-20T10:00:00.000Z')).toBe(false);
  });
});

describe('leitura de um link salvo', () => {
  it('teste que saiu do site e versão antiga viram aviso, e o resto aparece', () => {
    const { modules, outdated } = readSharedModules({
      mbti: { module: 'mbti', version: 'mbti-1', summary: {}, quality: {} },
      eneagrama: { ...ENNEA_SP8, version: 'enea-0' },
      socionics: SOCIO_LSI,
    });
    expect(Object.keys(modules)).toEqual(['socionics']);
    expect(outdated).toEqual(['MBTI', 'Eneagrama']);
  });

  it('conteúdo estranho não quebra', () => {
    for (const raw of [null, 'x', [], {}, { socionics: null }]) expect(readSharedModules(raw).modules).toEqual({});
  });
});

describe('escolhas no link (contestação)', () => {
  const sent = { socionics: { answers: LSI_ANSWERS } };
  const prepare = (choices: unknown) => {
    const res = prepareShare({ modules: sent, choices });
    if (!res.ok) throw new Error(res.error);
    return res.value;
  };

  it('mantém uma escolha válida', () => {
    const v = prepare({ socionics: { revised: 2, choice: { part: 'tipo', code: 'LII' } } });
    expect(v.choices).toEqual({ socionics: { revised: 2, choice: { part: 'tipo', code: 'LII' } } });
  });

  it('descarta escolha de módulo que não foi enviado', () => {
    expect(prepare({ eneagrama: { revised: 1, choice: { part: 'tipo', code: 'sp7' } } }).choices).toEqual({});
  });

  it('código igual ao oficial recalculado vira choice null e some se não houve revisão', () => {
    expect(prepare({ socionics: { revised: 0, choice: { part: 'tipo', code: 'LSI' } } }).choices).toEqual({});
    expect(prepare({ socionics: { revised: 3, choice: { part: 'tipo', code: 'LSI' } } }).choices).toEqual({
      socionics: { revised: 3, choice: null },
    });
  });

  it('limita revised ao número de itens e trata não-números como 0', () => {
    const n = getItems('socionics').length;
    expect(prepare({ socionics: { revised: 999, choice: null } }).choices.socionics?.revised).toBe(n);
    expect(prepare({ socionics: { revised: 'x', choice: { part: 'tipo', code: 'LII' } } }).choices.socionics?.revised).toBe(0);
    expect(prepare({ socionics: { revised: -4, choice: { part: 'tipo', code: 'LII' } } }).choices.socionics?.revised).toBe(0);
  });

  it('descarta parte e código inválidos', () => {
    expect(prepare({ socionics: { revised: 1, choice: { part: 'ordem', code: 'LII' } } }).choices.socionics?.choice).toBeNull();
    expect(prepare({ socionics: { revised: 1, choice: { part: 'tipo', code: 'ZZZZ' } } }).choices.socionics?.choice).toBeNull();
  });

  it('descarta código de Eneagrama sem instinto (só o dígito)', () => {
    const out = parseChoices({ eneagrama: { revised: 0, choice: { part: 'tipo', code: '8' } } }, { eneagrama: ENNEA_SP8 });
    expect(out).toEqual({});
  });

  it('nunca guarda o motivo nem outras chaves', () => {
    const v = prepare({ socionics: { revised: 1, reason: 'x', choice: { part: 'tipo', code: 'LII', reason: 'y' }, extra: 1 } });
    expect(JSON.stringify(v.choices)).not.toContain('reason');
    expect(JSON.stringify(v.choices)).not.toContain('extra');
  });

  it('sem choices continua funcionando e devolve {}', () => {
    const res = prepareShare({ modules: sent });
    expect(res.ok && res.value.choices).toEqual({});
    expect(parseChoices('lixo', { socionics: SOCIO_LSI })).toEqual({});
  });

  it('resultsInsert omite a chave choices quando vazio', () => {
    const row = { app_version: '1' } as Parameters<typeof resultsInsert>[0];
    expect('choices' in resultsInsert(row, {})).toBe(false);
    const full = resultsInsert(row, { socionics: { revised: 1, choice: null } });
    expect(full.choices).toEqual({ socionics: { revised: 1, choice: null } });
  });
});
