import { BIGFIVE_FACTORS } from '../scoring/bigfive';
import { getSupabase } from '../supabase-server';
import type { Norms } from '../types';

/** Médias da comunidade (só de quem autorizou o uso anônimo). */
export async function getNorms(): Promise<Norms | null> {
  const db = getSupabase();
  if (!db) return null;
  const { data, error } = await db.from('bigfive_norms').select('*').maybeSingle();
  if (error || !data) return null;
  const row = data as Record<string, unknown>;
  const factors: Norms['factors'] = {};
  for (const f of BIGFIVE_FACTORS) {
    const k = f.toLowerCase();
    const mean = Number(row[`${k}_mean`]);
    const sd = Number(row[`${k}_sd`]);
    if (Number.isFinite(mean) && Number.isFinite(sd) && sd > 0) factors[f] = { mean, sd };
  }
  return { n: Number(row.n) || 0, factors };
}
