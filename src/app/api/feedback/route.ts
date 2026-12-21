import { isModuleId } from '@/lib/modules';
import { BodyError, clientKey, json, rateLimit, readJsonBody, sameOrigin } from '@/lib/server/api';
import { SITE } from '@/lib/site';
import { getSupabase, isMissingTable } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const RATINGS = new Set(['bateu', 'parcial', 'nao']);

/** Remove caracteres de controle e limita o tamanho. */
function clean(x: unknown, max: number): string | null {
  if (typeof x !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const s = x.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
  return s.length ? s : null;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: 'Origem não permitida.' }, 403);
  if (!rateLimit(`fb:${clientKey(request)}`, 30, 10 * 60_000)) {
    return json({ error: 'Muitos envios seguidos. Espere alguns minutos.' }, 429);
  }
  const db = getSupabase();
  if (!db) return json({ error: 'O envio de retorno ainda não foi ativado neste site.' }, 503);

  let body: unknown;
  try {
    body = await readJsonBody(request, 8_000);
  } catch (e) {
    const err = e instanceof BodyError ? e : new BodyError('Pedido inválido.', 400);
    return json({ error: err.message }, err.status);
  }
  const b = (body ?? {}) as Record<string, unknown>;
  if (!isModuleId(b.module)) return json({ error: 'Módulo inválido.' }, 400);
  if (typeof b.rating !== 'string' || !RATINGS.has(b.rating)) return json({ error: 'Avaliação inválida.' }, 400);

  const { error } = await db.from('feedback').insert({
    module: b.module,
    result_code: clean(b.code, 60),
    rating: b.rating,
    self_type: clean(b.selfType, 40),
    comment: clean(b.comment, 500),
    app_version: SITE.version,
  });
  if (error) {
    if (isMissingTable(error)) return json({ error: 'O banco de dados ainda está sendo preparado.' }, 503);
    console.error('[api/feedback] insert', error.code, error.message);
    return json({ error: 'Não foi possível enviar agora.' }, 500);
  }
  return json({ ok: true }, 201);
}
