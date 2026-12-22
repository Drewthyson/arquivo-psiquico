import { describe, expect, it } from 'vitest';
import { feedbackInsert, parseFeedback } from '../src/lib/feedback';

const base = { module: 'socionics', code: 'LSE', rating: 'nao', selfType: 'EII', comment: 'achei estranho' };

describe('parseFeedback', () => {
  it('monta a linha com o palpite marcado como declarado antes', () => {
    const res = parseFeedback({ ...base, selfTypeBefore: true });
    expect(res).toEqual({
      ok: true,
      row: {
        module: 'socionics',
        result_code: 'LSE',
        rating: 'nao',
        self_type: 'EII',
        self_type_before: true,
        comment: 'achei estranho',
      },
    });
  });

  it('palpite editado vai como não declarado antes', () => {
    const res = parseFeedback({ ...base, selfType: 'LII', selfTypeBefore: false });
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

describe('feedbackInsert', () => {
  it('sem palpite, não manda a coluna nova (o retorno funciona mesmo se a migração falhar)', () => {
    const res = parseFeedback(base);
    if (!res.ok) throw new Error(res.error);
    const ins = feedbackInsert(res.row, '2.0.0');
    expect('self_type_before' in ins).toBe(false);
    expect(ins).toMatchObject({ module: 'socionics', rating: 'nao', self_type: 'EII', app_version: '2.0.0' });
  });

  it('com palpite, manda a marca', () => {
    const res = parseFeedback({ ...base, selfTypeBefore: true });
    if (!res.ok) throw new Error(res.error);
    expect(feedbackInsert(res.row, '2.0.0').self_type_before).toBe(true);
  });
});
