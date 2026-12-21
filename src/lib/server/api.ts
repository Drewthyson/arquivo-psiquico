// Utilitários das rotas de API (somente servidor).

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(data, { status, headers: { 'cache-control': 'no-store', ...headers } });
}

export class BodyError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

/** Lê o corpo JSON com limite de tamanho. */
export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > maxBytes) throw new BodyError('Pedido grande demais.', 413);
  const text = await request.text();
  if (text.length > maxBytes) throw new BodyError('Pedido grande demais.', 413);
  try {
    return JSON.parse(text);
  } catch {
    throw new BodyError('JSON inválido.', 400);
  }
}

/** Bloqueia envios feitos a partir de outros sites (quando o navegador informa a origem). */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Chave aproximada do cliente para limitar abusos. Não é guardada em lugar nenhum. */
export function clientKey(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  const ip = (fwd ? fwd.split(',')[0] : request.headers.get('x-real-ip')) ?? 'anon';
  return createHash('sha256').update(ip.trim()).digest('hex').slice(0, 16);
}

const buckets = new Map<string, { count: number; reset: number }>();

/** Limite simples por instância (melhor esforço — o plano gratuito não tem Redis). */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
  }
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

/** Identificador aleatório sem viés e sem caracteres ambíguos (0/O, 1/l/I). */
export function randomId(length = 10): string {
  const n = ID_ALPHABET.length;
  const limit = 256 - (256 % n);
  let out = '';
  while (out.length < length) {
    for (const byte of randomBytes(length * 2)) {
      if (byte < limit) out += ID_ALPHABET[byte % n];
      if (out.length === length) break;
    }
  }
  return out;
}

export function randomToken(): string {
  return randomBytes(24).toString('base64url'); // 32 caracteres
}

export function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

export function safeEqualHex(a: string, b: string): boolean {
  const x = Buffer.from(a, 'hex');
  const y = Buffer.from(b, 'hex');
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}
