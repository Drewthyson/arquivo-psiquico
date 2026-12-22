/**
 * Resumo de todos os resultados numa imagem só (PNG 1080×1350), para mandar ou postar.
 * Aqui só ficam as partes puras: as linhas do resumo e o SVG. O PNG é feito no navegador.
 * Nunca entram respostas, datas, palpite declarado ou o motivo escrito na contestação.
 */
import { officialCode } from './contest';
import { chanceText, declaredLabel } from './declared';
import { leiturasFor, topsOf } from './leituras';
import { resultCode } from './result-code';
import { sloanCode, sloanOptions } from './sloan';
import type { ApSummary, BigFiveSummary, EnneaSummary, MbtiSummary, ModuleId, ResultsMap, StoredResult } from './types';

export interface SummaryRow {
  label: string;
  value: string;
  chance?: string;
  /** Resultado oficial riscado, quando a pessoa marcou outra leitura (peça 2). */
  struck?: string;
}

export interface SummaryData {
  rows: SummaryRow[];
  tension: string | null;
}

export const IMAGE_WIDTH = 1080;
export const IMAGE_HEIGHT = 1350;
const MAX_TENSION = 70;

function pctShort(p: number): string {
  const n = Math.round(p * 100);
  return n < 1 ? '<1%' : `${n}%`;
}

/** Aplica a escolha da peça 2, se houver: a escolha vira o valor e o oficial vai riscado. */
function withChoice(row: SummaryRow, module: ModuleId, r: StoredResult): SummaryRow {
  const code = r.choice?.code;
  if (typeof code !== 'string' || !code) return row;
  // No MBTI o valor da linha já é o oficial certo (com "x" quando inconclusivo).
  const official = module === 'mbti' ? '' : officialCode(r);
  return {
    label: row.label,
    value: declaredLabel(module, code),
    chance: 'escolha sua',
    struck: official ? declaredLabel(module, official) : row.value,
  };
}

export function summaryData(results: ResultsMap): SummaryData {
  const rows: SummaryRow[] = [];

  if (results.mbti) {
    const s = results.mbti.summary as MbtiSummary;
    const row = { label: 'MBTI', value: s.verdict === 'inconclusivo' ? s.display : s.top, chance: chanceText(s.topP) };
    rows.push(withChoice(row, 'mbti', results.mbti as StoredResult));
  }
  if (results.eneagrama) {
    const s = results.eneagrama.summary as EnneaSummary;
    const row = { label: 'Eneagrama', value: `Tipo ${s.top}`, chance: chanceText(s.topP) };
    rows.push(withChoice(row, 'eneagrama', results.eneagrama as StoredResult));
  }
  if (results.ap) {
    const s = results.ap.summary as ApSummary;
    const row = { label: 'Psicosofia', value: s.top, chance: chanceText(s.ranking[0]?.p ?? s.topP) };
    rows.push(withChoice(row, 'ap', results.ap as StoredResult));
  }
  if (results.bigfive) {
    const s = results.bigfive.summary as BigFiveSummary;
    rows.push({ label: 'Big Five', value: resultCode(results.bigfive) });
    const code = sloanCode(s);
    const extra = code.includes('x')
      ? ' · ' +
        sloanOptions(s)
          .slice(0, 2)
          .map((o) => `${o.code} ${pctShort(o.p)}`)
          .join(' · ')
      : '';
    rows.push({ label: 'SLOAN', value: code + extra });
  }

  const tops = topsOf({
    mbti: results.mbti?.summary as MbtiSummary | undefined,
    eneagrama: results.eneagrama?.summary as EnneaSummary | undefined,
    ap: results.ap?.summary as ApSummary | undefined,
  });
  // A tensão vem do resultado oficial; com uma escolha marcada ela contradiria a linha de cima.
  const hasChoice = rows.some((row) => row.struck);
  const t = !hasChoice && Object.keys(tops).length >= 2 ? leiturasFor(tops).find((l) => l.kind === 'tensao') : undefined;
  const tension = t ? (t.titulo.length > MAX_TENSION ? t.titulo.slice(0, MAX_TENSION - 1) + '…' : t.titulo) : null;

  return { rows, tension };
}

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const PAPER = '#FFF9EF';
const INK = '#201C1B';
const MUTED = '#574F4A';
const ORANGE = '#FF752D';
const LILAC = '#C2AEFA';
const SERIF = "Georgia, 'Times New Roman', serif";
const MONO = 'ui-monospace, Menlo, Consolas, monospace';

function text(x: number, y: number, size: number, content: string, attrs = ''): string {
  return `<text x="${x}" y="${y}" font-size="${size}" ${attrs}>${escapeXml(content)}</text>`;
}

export function summarySvg(data: SummaryData, host: string): string {
  const W = IMAGE_WIDTH;
  const H = IMAGE_HEIGHT;
  const L = 90;
  const R = W - 90;
  const parts: string[] = [];

  parts.push(`<rect width="${W}" height="${H}" fill="${PAPER}"/>`);
  parts.push(`<rect x="50" y="52" width="${W - 90}" height="${H - 76}" rx="28" fill="${INK}"/>`);
  parts.push(`<rect x="40" y="40" width="${W - 90}" height="${H - 76}" rx="28" fill="${PAPER}" stroke="${INK}" stroke-width="5"/>`);
  // Faixa lilás do topo, com os cantos de cima acompanhando a moldura.
  parts.push(`<path d="M40 226V68a28 28 0 0 1 28-28H${W - 78}a28 28 0 0 1 28 28V226Z" fill="${LILAC}" stroke="${INK}" stroke-width="5"/>`);
  parts.push(text(L, 130, 58, 'GATO SOQUETE', `font-family="${SERIF}" font-weight="700"`));
  parts.push(text(L, 186, 28, 'ARQUIVO PSÍQUICO · resumo dos resultados', `font-family="${MONO}"`));
  parts.push(`<rect x="${L}" y="254" width="120" height="10" fill="${ORANGE}"/>`);

  const step = data.rows.length > 4 ? 150 : 170;
  let y = 324;
  for (const row of data.rows) {
    const head = row.struck
      ? `${text(L, y, 28, row.label.toUpperCase(), `font-family="${MONO}" letter-spacing="3" fill="${MUTED}"`)}` +
        text(L + 260, y, 28, row.struck, `font-family="${MONO}" fill="${MUTED}"`) +
        // Risco desenhado à mão: nem todo navegador aplica text-decoration ao rasterizar SVG.
        `<line data-strike="1" x1="${L + 255}" y1="${y - 9}" x2="${L + 265 + Math.round(row.struck.length * 0.6 * 28)}" y2="${y - 9}" stroke="${MUTED}" stroke-width="3"/>`
      : text(L, y, 28, row.label.toUpperCase(), `font-family="${MONO}" letter-spacing="3" fill="${MUTED}"`);
    parts.push(head);
    const size = row.value.length > 24 ? 40 : 60;
    parts.push(text(L, y + 70, size, row.value, `font-family="${MONO}" font-weight="700"`));
    if (row.chance) {
      parts.push(text(R, y + 70, 34, row.chance, `font-family="${SERIF}" text-anchor="end" fill="${MUTED}"`));
    }
    y += step;
  }

  const footY = H - 160;
  if (data.tension) {
    parts.push(`<line x1="${L}" y1="${footY - 150}" x2="${R}" y2="${footY - 150}" stroke="${INK}" stroke-width="1"/>`);
    parts.push(text(L, footY - 95, 34, `Tensão: ${data.tension}`, `font-family="${SERIF}"`));
    parts.push(text(L, footY - 55, 26, '(leitura da comunidade, fora da escala A–E)', `font-family="${SERIF}" font-style="italic" fill="${MUTED}"`));
  }
  parts.push(`<line x1="${L}" y1="${footY}" x2="${R}" y2="${footY}" stroke="${INK}" stroke-width="2"/>`);
  parts.push(text(L, footY + 55, 28, 'Teste de autoconhecimento, não diagnóstico.', `font-family="${SERIF}"`));
  parts.push(text(L, footY + 95, 28, host, `font-family="${MONO}" fill="${MUTED}"`));

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="${INK}">` +
    parts.join('') +
    '</svg>'
  );
}
