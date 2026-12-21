import { feedbackInsert, parseFeedback } from '@/lib/feedback';
import { BodyError, clientKey, json, rateLimit, readJsonBody, sameOrigin } from '@/lib/server/api';
import { SITE } from '@/lib/site';
import { getSupabase, isMissingTable } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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
  const parsed = parseFeedback(body);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  const { error } = await db.from('feedback').insert(feedbackInsert(parsed.row, SITE.version));
  if (error) {
    if (isMissingTable(error)) return json({ error: 'O banco de dados ainda está sendo preparado.' }, 503);
    console.error('[api/feedback] insert', error.code, error.message);
    return json({ error: 'Não foi possível enviar agora.' }, 500);
  }
  return json({ ok: true }, 201);
}
