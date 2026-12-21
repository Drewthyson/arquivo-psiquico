import { clientKey, json, rateLimit, safeEqualHex, sameOrigin, sha256 } from '@/lib/server/api';
import { DELETE_TOKEN_RE, SHARE_ID_RE } from '@/lib/share';
import { getSupabase, isMissingTable } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Apaga um dossiê salvo. Exige o código secreto entregue na criação. */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!sameOrigin(request)) return json({ error: 'Origem não permitida.' }, 403);
  if (!rateLimit(`del:${clientKey(request)}`, 30, 10 * 60_000)) {
    return json({ error: 'Muitas tentativas seguidas. Espere alguns minutos.' }, 429);
  }
  const token = request.headers.get('x-delete-token') ?? '';
  if (!SHARE_ID_RE.test(id) || !DELETE_TOKEN_RE.test(token)) return json({ error: 'Link ou código inválido.' }, 400);

  const db = getSupabase();
  if (!db) return json({ error: 'O salvamento online não está ativado neste site.' }, 503);

  const { data, error } = await db.from('results').select('delete_token_hash').eq('id', id).maybeSingle();
  if (error) {
    if (isMissingTable(error)) return json({ error: 'Banco de dados indisponível.' }, 503);
    console.error('[api/results/:id] select', error.code, error.message);
    return json({ error: 'Não foi possível apagar agora.' }, 500);
  }
  if (!data) return json({ error: 'Este link não existe mais.' }, 404);
  if (!safeEqualHex(String(data.delete_token_hash), sha256(token))) {
    return json({ error: 'Código de exclusão incorreto.' }, 403);
  }

  const del = await db.from('results').delete().eq('id', id);
  if (del.error) {
    console.error('[api/results/:id] delete', del.error.code, del.error.message);
    return json({ error: 'Não foi possível apagar agora.' }, 500);
  }
  return json({ ok: true });
}
