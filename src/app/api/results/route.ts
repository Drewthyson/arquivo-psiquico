import { BodyError, clientKey, json, randomId, randomToken, rateLimit, readJsonBody, sameOrigin, sha256 } from '@/lib/server/api';
import { getCalibration } from '@/lib/server/norms';
import { prepareShare, resultsInsert } from '@/lib/share';
import { SITE } from '@/lib/site';
import { getSupabase, isMissingTable } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Salva um dossiê e devolve o id do link + o código secreto para apagá-lo. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: 'Origem não permitida.' }, 403);
  if (!rateLimit(`save:${clientKey(request)}`, 20, 10 * 60_000)) {
    return json({ error: 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.' }, 429);
  }

  const db = getSupabase();
  if (!db) return json({ error: 'O salvamento online ainda não foi ativado neste site.' }, 503);

  let body: unknown;
  try {
    body = await readJsonBody(request, 150_000);
  } catch (e) {
    const err = e instanceof BodyError ? e : new BodyError('Pedido inválido.', 400);
    return json({ error: err.message }, err.status);
  }

  const calibration = await getCalibration().catch(() => null);
  const prepared = prepareShare(body, Date.now(), calibration ?? null);
  if (!prepared.ok) return json({ error: prepared.error }, 400);
  const p = prepared.value;

  const token = randomToken();
  const row = resultsInsert({
    app_version: SITE.version,
    modules: p.modules,
    quality: p.quality,
    research_consent: p.consent,
    answers: p.answers,
    bigfive: p.bigfive,
    delete_token_hash: sha256(token),
  }, p.choices);

  for (let attempt = 0; attempt < 3; attempt++) {
    const id = randomId(10);
    const { error } = await db.from('results').insert({ id, ...row });
    if (!error) return json({ id, token }, 201);
    if (error.code === '23505') continue; // id repetido (raríssimo): tenta outro
    if (isMissingTable(error)) {
      return json({ error: 'O banco de dados ainda está sendo preparado. Tente de novo mais tarde.' }, 503);
    }
    console.error('[api/results] insert', error.code, error.message);
    return json({ error: 'Não foi possível salvar agora. Tente de novo em instantes.' }, 500);
  }
  return json({ error: 'Não foi possível gerar um link. Tente de novo.' }, 500);
}
