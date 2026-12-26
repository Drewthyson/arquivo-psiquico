import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ComparisonCard } from '../src/components/results/ComparisonCard';
import { ReviewNote } from '../src/components/results/ReviewNote';
import { getResultLabels } from '../src/lib/data/labels';
import { BIGFIVE_QUESTIONS } from '../src/lib/data/questions/bigfive';
import { buildResult } from '../src/lib/modules';
import type { Answers, ModuleId, StoredResult } from '../src/lib/types';
import { AP_VLEF, ENNEA_SP8, idealAnswers, SOCIO_LSI } from './contest-fixtures';

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);

describe('quando refazer, na tela', () => {
  const note = (id: ModuleId, now: Date, done = at(2026, 12, 26).toISOString()) =>
    renderToStaticMarkup(createElement(ReviewNote, { id, completedAt: done, now }));

  it('antes do prazo mostra as duas datas, sem convite', () => {
    const html = note('bigfive', at(2027, 1, 5));
    expect(text(html)).toContain('Vale refazer a partir de 26/12/2027.');
    expect(text(html)).toContain('menos de 25 anos, a partir de 26/06/2027.');
    expect(html).toContain('/metodologia#validade');
    expect(html).not.toContain('/teste/bigfive');
  });

  it('entre seis meses e um ano, avisa só quem tem menos de 25', () => {
    expect(text(note('bigfive', at(2027, 7, 1)))).toContain('Se você tem menos de 25 anos, já vale agora.');
  });

  it('depois de um ano vira convite, e diz que o resultado continua valendo', () => {
    const html = note('bigfive', at(2028, 2, 26));
    expect(text(html)).toContain('Este resultado tem 1 ano e 2 meses. Quer refazer?');
    expect(text(html)).toContain('continua valendo');
    expect(html).toContain('href="/teste/bigfive"');
  });

  it('data ilegível não mostra nada, e os testes de tipo nunca têm data', () => {
    expect(note('bigfive', at(2028, 1, 1), 'x')).toBe('');
    for (const id of ['eneagrama', 'socionics', 'ap'] as const) {
      const t = text(note(id, at(2036, 1, 1)));
      expect(t).toContain('Sem prazo');
      expect(t).toContain('Refaça se ficar em dúvida.');
      expect(t).not.toMatch(/\d/);
    }
  });
});

function take<M extends ModuleId>(id: M, answers: Answers, when: Date): StoredResult<M> {
  const map = (v: number) => Object.fromEntries(Object.keys(answers).map((k) => [k, v]));
  return { ...buildResult(id, answers, map(0), map(4000), when.toISOString()), answers, picks: map(0), times: map(4000) };
}

describe('antes e depois, na tela', () => {
  const card = (result: StoredResult, previous: StoredResult[]) =>
    renderToStaticMarkup(createElement(ComparisonCard, { result, previous, labels: getResultLabels(), onClear: () => undefined }));
  const big = (n: number, when: Date) =>
    take(
      'bigfive',
      Object.fromEntries(
        BIGFIVE_QUESTIONS.map((q, i) => {
          const v = q.factor === 'N' ? n : 3 + (i % 2);
          return [q.id, q.key === -1 ? 6 - v : v];
        }),
      ),
      when,
    );

  it('Big Five: aponta só o traço que passou da margem', () => {
    const t = text(card(big(1, at(2027, 12, 26)), [big(5, at(2026, 12, 26))]));
    expect(t).toContain('Um traço passou da margem de erro.');
    expect(t).toMatch(/Neuroticismo\s+Desceu\s+100\s+0/);
    expect(t.match(/Desceu|Subiu/g)).toHaveLength(1);
    expect(t).toContain('Tempo entre os dois: 1 ano.');
    expect(t).not.toContain('Passou menos de um mês');
  });

  it('avisa quando passou pouco tempo, e deixa escolher entre vários anteriores', () => {
    const html = card(big(3, at(2026, 12, 28)), [big(3, at(2026, 12, 26)), big(2, at(2026, 1, 1))]);
    expect(text(html)).toContain('Nenhum traço passou da margem de erro.');
    expect(text(html)).toContain('Passou menos de um mês');
    expect(html.match(/<option/g)).toHaveLength(2);
    expect(text(html)).toContain('Apagar os 2 anteriores');
  });

  it('testes de tipo: antes, agora e respostas diferentes, sem dizer que a pessoa mudou', () => {
    const now = take('socionics', idealAnswers('SLE'), at(2027, 12, 26));
    const html = card(now, [{ ...SOCIO_LSI, completedAt: at(2026, 12, 26).toISOString() }]);
    expect(html).toContain('href="/ficha/socionics-lsi"');
    expect(html).toContain('href="/ficha/socionics-sle"');
    expect(text(html)).toMatch(/\d+ de 48 respostas ficaram diferentes/);
    expect(text(html)).toContain('não prova que você mudou');
  });

  it('resultado igual não traz o aviso; Eneagrama tem duas partes; sem anterior não mostra nada', () => {
    const same = (r: StoredResult) => text(card({ ...r, completedAt: at(2028, 1, 1).toISOString() }, [r]));
    expect(same(ENNEA_SP8)).toMatch(/ Tipo 8 \(.*antes, Tipo 8 .*Instinto: sp /);
    expect(same(ENNEA_SP8)).not.toContain('Tipo:');
    expect(same(AP_VLEF)).toContain('0 de 48 respostas ficaram diferentes.');
    expect(same(AP_VLEF)).not.toContain('não prova que você mudou');
    expect(card(SOCIO_LSI, [])).toBe('');
  });
});
