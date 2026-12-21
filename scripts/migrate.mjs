// Aplica supabase/schema.sql no banco antes do build.
// - Sem variáveis de banco: pula (o site funciona, só sem os recursos online).
// - Se falhar: avisa e NÃO derruba o build.
// As variáveis POSTGRES_* são criadas automaticamente pela integração Supabase ↔ Vercel.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const NAMES = ['POSTGRES_URL_NON_POOLING', 'POSTGRES_URL', 'DATABASE_URL'];
const candidates = NAMES.map((name) => [name, process.env[name]]).filter(([, v]) => typeof v === 'string' && v.length > 0);

if (candidates.length === 0) {
  console.log('[migrate] Nenhuma variável de banco definida — migração pulada.');
  process.exit(0);
}

const sql = readFileSync(fileURLToPath(new URL('../supabase/schema.sql', import.meta.url)), 'utf8');

/** Monta a configuração sem os parâmetros da URL (sslmode etc. mudam de sentido entre versões do pg). */
function configFrom(urlString) {
  const u = new URL(urlString);
  const local = ['localhost', '127.0.0.1', '::1'].includes(u.hostname);
  return {
    host: u.hostname,
    port: Number(u.port || 5432),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.replace(/^\//, '')) || 'postgres',
    ssl: local ? false : { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000,
    statement_timeout: 60000,
  };
}

for (const [name, url] of candidates) {
  let client;
  try {
    client = new pg.Client(configFrom(url));
    await client.connect();
    await client.query(sql);
    console.log(`[migrate] Esquema aplicado com sucesso (via ${name}).`);
    await client.end();
    process.exit(0);
  } catch (err) {
    console.warn(`[migrate] Falhou via ${name}: ${err instanceof Error ? err.message : String(err)}`);
    try {
      await client?.end();
    } catch {
      // ignora
    }
  }
}

console.warn('[migrate] Não foi possível aplicar o esquema. O build continua; rode supabase/schema.sql no SQL Editor se precisar.');
process.exit(0);
