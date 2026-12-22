import { describe, expect, it } from 'vitest';
import { exampleResults } from '../src/lib/example';
import { MODULE_IDS, validateAnswers } from '../src/lib/modules';

describe('dossiê de exemplo', () => {
  it('tem os quatro testes, calculados pelo motor real a partir de respostas válidas', () => {
    const r = exampleResults();
    for (const id of MODULE_IDS) {
      expect(r[id], id).toBeTruthy();
      expect(validateAnswers(id, r[id]!.answers)).toBeNull();
      expect(r[id]!.quality.level, id).toBe('ok');
    }
  });

  it('é sempre o mesmo', () => {
    expect(exampleResults()).toEqual(exampleResults());
  });
});
