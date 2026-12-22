import { describe, expect, it } from 'vitest';
import { completedCount, homeAction, type StatusMap } from '../src/lib/home-state';
import { MODULE_IDS } from '../src/lib/modules';

const DATE = '2026-12-21T10:00:00.000Z';
const blank = (): StatusMap => ({
  bigfive: { answered: 0, total: 50, completedAt: null },
  mbti: { answered: 0, total: 32, completedAt: null },
  eneagrama: { answered: 0, total: 48, completedAt: null },
  ap: { answered: 0, total: 16, completedAt: null },
});
const allDone = (): StatusMap => {
  const s = blank();
  for (const id of MODULE_IDS) s[id].completedAt = DATE;
  return s;
};

describe('botão principal do início', () => {
  it('sem progresso (ou antes de ler o navegador): começa pelo primeiro teste', () => {
    const start = { label: 'Começar testes', href: '/teste/bigfive' };
    expect(homeAction(null)).toEqual(start);
    expect(homeAction(blank())).toEqual(start);
  });

  it('teste em andamento tem prioridade', () => {
    const s = blank();
    s.mbti.answered = 12;
    expect(homeAction(s)).toEqual({ label: 'Continuar testes', href: '/teste/mbti' });
  });

  it('com um concluído, segue para o próximo que falta', () => {
    const s = blank();
    s.bigfive.completedAt = DATE;
    expect(homeAction(s)).toEqual({ label: 'Continuar testes', href: '/teste/mbti' });
  });

  it('com os quatro, abre o dossiê', () => {
    expect(homeAction(allDone())).toEqual({ label: 'Ver meu dossiê', href: '/resultado' });
  });

  it('com os quatro e um sendo refeito, continua esse teste', () => {
    const s = allDone();
    s.mbti.answered = 3;
    expect(homeAction(s)).toEqual({ label: 'Continuar testes', href: '/teste/mbti' });
  });
});

describe('contagem de concluídos', () => {
  it('conta só resultados prontos, mesmo com um teste sendo refeito', () => {
    expect(completedCount(null)).toBe(0);
    const s = blank();
    s.ap.completedAt = DATE;
    s.ap.answered = 5;
    s.mbti.answered = 10;
    expect(completedCount(s)).toBe(1);
  });
});
