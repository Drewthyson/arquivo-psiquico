// Cliente Supabase usado SOMENTE no servidor (rotas de API e páginas server-side).
// A chave secreta nunca vai para o navegador. Se as variáveis não existirem,
// o site continua funcionando e apenas os recursos online ficam desativados.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cached: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  cached =
    url && key
      ? createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
          global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
        })
      : null;
  return cached;
}

export function isDbConfigured(): boolean {
  return getSupabase() !== null;
}

/** Erro "tabela não existe" do PostgREST/Postgres. */
export function isMissingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === '42P01' || error.code === 'PGRST205' || /does not exist|schema cache/i.test(error.message ?? '');
}

/** Erro "coluna não existe" (42703): banco ainda sem a migração mais recente. */
export function isMissingColumn(error: { code?: string } | null): boolean {
  return error?.code === '42703';
}
