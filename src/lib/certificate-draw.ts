// Desenho do certificado num canvas 1600×1040. Só no navegador; a prévia e o PNG usam o mesmo canvas.
import type { Avatar } from './avatar';
import type { CertificateRow } from './certificate';
import { SITE } from './site';

export const CERTIFICATE_WIDTH = 1600;
export const CERTIFICATE_HEIGHT = 1040;

const INK = '#201C1B';
const PAPER = '#FFF9EF';
const ORANGE = '#FF752D';
const LILAC = '#C2AEFA';

interface Resources {
  cat: HTMLImageElement;
  logo: HTMLImageElement;
  fonts: { title: string; body: string; mono: string };
}

let resources: Promise<Resources> | null = null;

async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

let lastAvatar: { key: string; image: Promise<HTMLImageElement> } | null = null;

/** Imagem do gato personalizado. Guarda só a última, para não refazer o gato a cada letra do apelido. */
function avatarImage(a: Avatar): Promise<HTMLImageElement> {
  const key = JSON.stringify(a);
  if (lastAvatar?.key === key) return lastAvatar.image;
  const image = import('./avatar-svg').then(async ({ avatarSvg }) => {
    const url = URL.createObjectURL(new Blob([avatarSvg(a, 1200)], { type: 'image/svg+xml' }));
    try {
      return await loadImage(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  });
  lastAvatar = { key, image };
  image.catch(() => {
    if (lastAvatar?.image === image) lastAvatar = null; // permite tentar de novo
  });
  return image;
}

/** O next/font gera nomes próprios de fonte, então eles são lidos das variáveis do CSS. */
async function loadResources(): Promise<Resources> {
  const css = getComputedStyle(document.documentElement);
  const family = (name: string, fallback: string) => {
    const v = css.getPropertyValue(name).trim();
    return v ? `${v}, ${fallback}` : fallback;
  };
  const fonts = {
    title: family('--font-display-family', 'Georgia, serif'),
    body: family('--font-body-family', 'Arial, sans-serif'),
    mono: family('--font-mono-family', 'monospace'),
  };
  const [cat, logo] = await Promise.all([
    loadImage('/marca/gato.webp'),
    loadImage('/marca/simbolo.svg'),
    // Sem a fonte da marca o certificado ainda sai, com a fonte do aparelho.
    Promise.all([
      document.fonts.load(`700 80px ${fonts.title}`),
      document.fonts.load(`700 40px ${fonts.body}`),
      document.fonts.load(`400 30px ${fonts.mono}`),
    ]).catch(() => undefined),
  ]);
  return { cat, logo, fonts };
}

export interface CertificateDrawing {
  name: string;
  date: string;
  rows: CertificateRow[];
  hide: boolean;
  example: boolean;
  /** Gato montado pela pessoa; nulo usa a ilustração original. */
  avatar: Avatar | null;
}

/** `stillWanted` evita que um desenho atrasado passe por cima de outro mais novo. */
export async function drawCertificate(
  canvas: HTMLCanvasElement,
  o: CertificateDrawing,
  stillWanted: () => boolean = () => true,
): Promise<void> {
  resources ??= loadResources().catch((e) => {
    resources = null; // permite tentar de novo
    throw e;
  });
  const { cat, logo, fonts } = await resources;
  const custom = o.avatar && (await avatarImage(o.avatar));
  if (!stillWanted()) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('sem canvas');

  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const circle = (x: number, y: number, r: number, color: string) => {
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  /** Escreve diminuindo a letra até caber em `max`. */
  const line = (s: string, x: number, y: number, size: number, font: keyof typeof fonts, max = 1500, right = false) => {
    const weight = font === 'mono' ? 400 : 700;
    let n = size;
    ctx.fillStyle = INK;
    ctx.textAlign = right ? 'right' : 'left';
    ctx.font = `${weight} ${n}px ${fonts[font]}`;
    while (n > 24 && ctx.measureText(s).width > max) ctx.font = `${weight} ${--n}px ${fonts[font]}`;
    ctx.fillText(s, x, y, max);
  };
  const star = (x: number, y: number, r: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, r);
    for (let k = 0; k < 4; k++) {
      ctx.quadraticCurveTo(0, 0, -r, 0);
      ctx.rotate(Math.PI / 2);
    }
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.restore();
  };

  rect(0, 0, CERTIFICATE_WIDTH, CERTIFICATE_HEIGHT, INK);
  rect(10, 10, 1580, 1020, PAPER);
  rect(10, 10, 1580, 145, LILAC);
  rect(10, 155, 1580, 6, INK);
  ctx.drawImage(logo, 66, 39, 103, 90);
  line(SITE.brand, 188, 104, 62, 'title');
  line(SITE.name.toUpperCase(), 1530, 96, 34, 'mono', 600, true);

  line('CERTIFICADO DE PARTICIPAÇÃO', 75, 264, 36, 'mono');
  rect(77, 288, 140, 11, ORANGE);
  line(o.name, 70, 430, 115, 'title', 850);
  line('Concluiu os quatro testes de personalidade.', 76, 508, 36, 'body', 840);

  if (o.hide) {
    line(o.rows.map((r) => r.label).join(' · '), 77, 652, 43, 'title', 824);
    line(`${o.rows.length} DE ${o.rows.length} TESTES CONCLUÍDOS`, 77, 730, 33, 'mono');
  } else {
    o.rows.forEach((row, i) => {
      const x = i % 2 ? 520 : 77;
      const y = i > 1 ? 780 : 622;
      rect(x, y - 52, 391, 3, INK);
      line(row.label.toUpperCase(), x, y, 29, 'mono');
      line(row.value, x, y + 63, 45, 'title', 388);
    });
  }

  circle(1240, 536, 292, LILAC);
  ctx.save();
  ctx.clip();
  for (let y = 520; y < 850; y += 12) {
    for (let x = 942; x <= 1540; x += 12) circle(x, y, (y - 515) / 75, '#665491');
  }
  ctx.restore();
  if (custom) {
    // As orelhas e a pata do kit ocupam os cantos, então as estrelas ficam mais para fora.
    ctx.drawImage(custom, 942, 250, 587, 587);
    star(962, 296, 46);
    star(1528, 296, 30);
    star(1540, 846, 38);
  } else {
    ctx.drawImage(cat, 942, 223, 587, 587);
    star(1022, 282, 56);
    star(966, 352, 29);
    star(1484, 748, 54);
  }

  rect(10, 909, 1580, 6, INK);
  rect(10, 915, 1580, 115, ORANGE);
  line(o.example ? 'EXEMPLO FICTÍCIO' : `${SITE.name} · ${SITE.edition}`.toUpperCase(), 70, 987, 32, 'mono', 560);
  line('USO EDUCATIVO', 680, 987, 32, 'mono');
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.translate(1020 + i * 16, 995);
    ctx.transform(1, 0, -0.39, 1, 0, 0);
    rect(0, -50, 9, 50, INK);
    ctx.restore();
  }
  line(o.date, 1530, 987, 35, 'mono', 260, true);
}
