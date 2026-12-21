import { describe, expect, it } from 'vitest';
import { getItems } from '@/lib/modules';
import { randomId, randomToken, safeEqualHex, sha256 } from '@/lib/server/api';
import { DELETE_TOKEN_RE, prepareShare, SHARE_ID_RE } from '@/lib/share';
import type { Answers, ModuleId } from '@/lib/types';

function fill(id: ModuleId, value: (i: number) => number): Answers {
  return Object.fromEntries(getItems(id).map((it, i) => [it.id, value(i)]));
}

describe('prepareShare', () => {
  const mbti = fill('mbti', (i) => i % 4);
  const bigfive = fill('bigfive', (i) => (i % 5) + 1);

  it('recalcula no servidor e ignora resumos enviados pelo navegador', () => {
    const res = prepareShare({
      consent: false,
      modules: { mbti: { answers: mbti, summary: { top: 'FAKE' }, completedAt: '2026-01-01T00:00:00Z' } },
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.modules.mbti?.summary.top).not.toBe('FAKE');
    expect(res.value.modules.mbti?.summary.ranking).toHaveLength(16);
    expect(res.value.answers).toBeNull();
    expect(res.value.bigfive).toBeNull();
  });

  it('nunca leva o palpite de tipo para o link público', () => {
    const res = prepareShare({ consent: true, modules: { mbti: { answers: mbti, declared: 'INFP' } } });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.modules.mbti).toBeDefined();
    expect('declared' in res.value.modules.mbti!).toBe(false);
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
    const partial = { ...mbti };
    delete partial[Object.keys(partial)[0]];
    expect(prepareShare({ modules: { mbti: { answers: partial } } }).ok).toBe(false);
    expect(prepareShare({ modules: { mbti: { answers: { ...mbti, extra: 1 } } } }).ok).toBe(false);
  });

  it('corrige datas absurdas', () => {
    const now = Date.parse('2026-06-01T12:00:00Z');
    const res = prepareShare({ modules: { mbti: { answers: mbti, completedAt: '2999-01-01' } } }, now);
    expect(res.ok && res.value.modules.mbti?.completedAt).toBe(new Date(now).toISOString());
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
    const antiga = 'mbti@2026-12-20T10:00:00.000Z|bigfive@2026-12-20T10:10:00.000Z';
    const nova = 'bigfive@2026-12-20T10:10:00.000Z|mbti@2026-12-20T10:00:00.000Z';
    expect(sameSignature(antiga, nova)).toBe(true);
    expect(sameSignature(antiga, 'bigfive@2026-12-21T09:00:00.000Z|mbti@2026-12-20T10:00:00.000Z')).toBe(false);
    expect(sameSignature(antiga, 'mbti@2026-12-20T10:00:00.000Z')).toBe(false);
  });
});
