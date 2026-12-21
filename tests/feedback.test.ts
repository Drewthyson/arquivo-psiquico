import { describe, expect, it } from 'vitest';
import { parseFeedback } from '../src/lib/feedback';

const base = { module: 'mbti', code: 'ESTJ', rating: 'nao', selfType: 'INFP', comment: 'achei estranho' };

describe('parseFeedback', () => {
  it('monta a linha com o palpite marcado como declarado antes', () => {
    const res = parseFeedback({ ...base, selfTypeBefore: true });
    expect(res).toEqual({
      ok: true,
      row: {
        module: 'mbti',
        result_code: 'ESTJ',
        rating: 'nao',
        self_type: 'INFP',
        self_type_before: true,
        comment: 'achei estranho',
      },
    });
  });

  it('palpite editado vai como não declarado antes', () => {
    const res = parseFeedback({ ...base, selfType: 'INTP', selfTypeBefore: false });
    expect(res.ok && res.row.self_type_before).toBe(false);
  });

  it('sem o campo, a marca fica vazia', () => {
    const res = parseFeedback(base);
    expect(res.ok && res.row.self_type_before).toBeNull();
  });

  it('marca sem tipo escrito fica vazia (a pessoa apagou o palpite)', () => {
    const res = parseFeedback({ ...base, selfType: '   ', selfTypeBefore: true });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.row.self_type).toBeNull();
    expect(res.row.self_type_before).toBeNull();
  });

  it('recusa marca que não é verdadeiro/falso', () => {
    expect(parseFeedback({ ...base, selfTypeBefore: 'sim' })).toEqual({ ok: false, error: 'Campo inválido.' });
    expect(parseFeedback({ ...base, selfTypeBefore: 1 })).toEqual({ ok: false, error: 'Campo inválido.' });
  });

  it('mantém as validações de módulo e avaliação', () => {
    expect(parseFeedback({ ...base, module: 'tarot' })).toEqual({ ok: false, error: 'Módulo inválido.' });
    expect(parseFeedback({ ...base, rating: 'talvez' })).toEqual({ ok: false, error: 'Avaliação inválida.' });
    expect(parseFeedback(null)).toEqual({ ok: false, error: 'Módulo inválido.' });
  });

  it('limpa caracteres de controle e corta textos longos', () => {
    const res = parseFeedback({ ...base, comment: '\u0000oi' + 'x'.repeat(600), selfType: 'I'.repeat(50) });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.row.comment!.startsWith('oi')).toBe(true);
    expect(res.row.comment).toHaveLength(500);
    expect(res.row.self_type).toHaveLength(40);
  });
});
