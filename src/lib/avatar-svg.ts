/**
 * Junta as peças do gato em um SVG. Os desenhos pesam cerca de 100 KB:
 * importe este arquivo só sob demanda, com import().
 */
import { type Avatar, BASE_COLORS, type ColorKey, layerIds } from './avatar';
import parts from './data/avatar-parts.json';

const CHANNELS = new Map((Object.keys(BASE_COLORS) as ColorKey[]).map((k) => [BASE_COLORS[k] as string, k]));
const MIRROR = 'translate(600 0) scale(-1 1)';

/** `view` recorta o quadro de 600 × 600, para miniaturas que mostram só o rosto. */
export function avatarSvg(a: Avatar, size: number, view = '0 0 600 600'): string {
  const body = layerIds(a)
    .map((id) => {
      // Uma passagem só: uma cor já trocada nunca é trocada de novo.
      const art = (parts as Record<string, string>)[id].replace(/#[\dA-Fa-f]{6}\b/g, (hex) => {
        const channel = CHANNELS.get(hex.toUpperCase());
        return channel ? a.cores[channel] : hex;
      });
      // No aceno a pata cobre a bochecha do curativo, então ele vai para a outra.
      const inner = id === 'extra/curativo' && a.pose === 'aceno' ? `<g transform="${MIRROR}">${art}</g>` : art;
      return `<g data-part="${id}">${inner}</g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${size}" height="${size}">${body}</svg>`;
}
