import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DeclaredCard } from '../src/components/results/DeclaredCard';
import { ENNEA_QUESTIONS } from '../src/lib/data/questions/eneagrama';
import { buildResult } from '../src/lib/modules';
import type { Answers, StoredResult } from '../src/lib/types';

function cardText(result: StoredResult): string {
  return renderToStaticMarkup(createElement(DeclaredCard, { result }))
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ');
}

describe('cartão do palpite', () => {
  it('Eneagrama: tipo certo com instinto errado só diz que o TIPO concorda', () => {
    // tipo 8 alto; instinto sp alto e sx baixo
    const answers: Answers = Object.fromEntries(
      ENNEA_QUESTIONS.map((q) => [q.id, q.target === 8 || q.target === 'sp' ? 5 : 1]),
    );
    const base = buildResult('eneagrama', answers, {}, {}, '2026-12-21T00:00:00.000Z');
    const result = { ...base, answers, picks: {}, times: {}, declared: 'sx8' } as StoredResult;
    const text = cardText(result);
    expect(text).not.toMatch(/Tipo 8 · sx, e suas respostas concordam \(/); // concordância sem ressalva
    expect(text).toContain('suas respostas concordam no Tipo 8');
    expect(text).toContain('Instinto sx: menos de 1%');
  });
});
