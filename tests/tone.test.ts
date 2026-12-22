import { describe, expect, it } from 'vitest';
import { SYSTEMS } from '../src/lib/data/systems';
import { systemTone } from '../src/lib/tone';

describe('cor de cada sistema', () => {
  it('cada teste tem a sua cor, e os sistemas derivados seguem o teste de origem', () => {
    expect(systemTone('bigfive')).toBe('lilas');
    expect(systemTone('mbti')).toBe('laranja');
    expect(systemTone('funcoes')).toBe('laranja');
    expect(systemTone('socionics')).toBe('laranja');
    expect(systemTone('eneagrama')).toBe('sol');
    expect(systemTone('instintos')).toBe('sol');
    expect(systemTone('ap')).toBe('menta');
  });

  it('sistemas sem símbolo no kit ficam em areia', () => {
    expect(systemTone('signos')).toBe('areia');
  });

  it('todo sistema do acervo tem cor', () => {
    for (const s of SYSTEMS) expect(systemTone(s.id), s.id).toBeTruthy();
  });
});
