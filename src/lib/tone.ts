import type { SystemId } from './types';

export type Tone = 'lilas' | 'laranja' | 'sol' | 'menta' | 'areia';

const TONES: Record<SystemId, Tone> = {
  bigfive: 'lilas',
  mbti: 'laranja',
  funcoes: 'laranja',
  eneagrama: 'sol',
  instintos: 'sol',
  ap: 'menta',
  socionics: 'laranja',
  signos: 'areia',
};

/** Cor da identidade visual de cada sistema (classe CSS `tone-…`, que define --tone). */
export function systemTone(id: SystemId): Tone {
  return TONES[id];
}
