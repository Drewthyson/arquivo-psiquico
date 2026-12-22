import { calibrationFromRows } from '../calibration';
import { BIGFIVE_FACTORS } from '../scoring/bigfive';
import { getSupabase } from '../supabase-server';
import type { Norms, SocioCalibration } from '../types';

/** Calibração da Sociônica: `null` sem gente suficiente, `undefined` se não deu para consultar. */
export async function getCalibration(): Promise<SocioCalibration | null | undefined> {
  const db = getSupabase();
  if (!db) return null;
  const { data, error } = await db.from('socionics_norms').select('item, n, mean');
  return error ? undefined : calibrationFromRows(data);
}

/** Médias da comunidade (só de quem autorizou o uso anônimo). */
export async function getNorms(): Promise<Norms | null> {
  const db = getSupabase();
  if (!db) return null;
  const [{ data, error }, socionics] = await Promise.all([
    db.from('bigfive_norms').select('*').maybeSingle(),
    getCalibration().catch(() => undefined),
  ]);
  const row = (error ? null : (data as Record<string, unknown> | null)) ?? {};
  const factors: Norms['factors'] = {};
  for (const f of BIGFIVE_FACTORS) {
    const k = f.toLowerCase();
    const mean = Number(row[`${k}_mean`]);
    const sd = Number(row[`${k}_sd`]);
    if (Number.isFinite(mean) && Number.isFinite(sd) && sd > 0) factors[f] = { mean, sd };
  }
  return { n: Number(row.n) || 0, factors, socionics };
}
