import { SITE } from '@/lib/site';
import { getSupabase, isMissingTable } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Diagnóstico rápido. Também é chamado 1x por dia pelo cron da Vercel,
 * o que evita que o projeto gratuito do Supabase seja pausado por inatividade.
 */
export async function GET() {
  const db = getSupabase();
  let status: 'ok' | 'not_configured' | 'missing_tables' | 'error' = 'not_configured';
  if (db) {
    const { error } = await db.from('results').select('id').limit(1);
    status = !error ? 'ok' : isMissingTable(error) ? 'missing_tables' : 'error';
    if (error && status === 'error') console.error('[api/health]', error.code, error.message);
  }
  return Response.json(
    { ok: true, db: status, version: SITE.version, time: new Date().toISOString() },
    { headers: { 'cache-control': 'no-store' } },
  );
}
