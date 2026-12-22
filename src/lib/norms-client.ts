import { saveCalibration } from './storage';
import type { Norms } from './types';

/**
 * Busca as médias da comunidade e guarda a calibração da Sociônica neste navegador.
 * `changed` avisa que os resultados salvos precisam ser recalculados. Sem rede, tudo fica como estava.
 */
export async function fetchNorms(signal?: AbortSignal): Promise<{ norms: Norms | null; changed: boolean }> {
  const r = await fetch('/api/norms', { signal });
  const norms = r.ok ? ((await r.json()) as Norms | null) : null;
  if (!norms || typeof norms !== 'object') return { norms: null, changed: false };
  // `null` = ainda não há calibração; ausente = não deu para saber agora.
  const changed = norms.socionics === undefined ? false : saveCalibration(norms.socionics);
  return { norms: typeof norms.n === 'number' && norms.factors ? norms : null, changed };
}
