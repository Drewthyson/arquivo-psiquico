-- Arquivo Psíquico — esquema do banco (Supabase / PostgreSQL).
-- Idempotente: pode rodar quantas vezes quiser. É aplicado automaticamente a cada build
-- (scripts/migrate.mjs) e também pode ser colado no SQL Editor do Supabase.
--
-- Segurança: RLS ligado e SEM políticas => as chaves públicas (anon/authenticated) não leem
-- nem escrevem nada. Só o servidor do site, com a chave secreta, acessa as tabelas.

begin;

create table if not exists public.results (
  id                text primary key check (id ~ '^[A-Za-z0-9]{10}$'),
  created_at        timestamptz not null default now(),
  app_version       text not null,
  modules           jsonb not null,
  quality           jsonb,
  research_consent  boolean not null default false,
  answers           jsonb,     -- só com consentimento
  bigfive           jsonb,     -- médias por fator, só com consentimento
  delete_token_hash text not null check (char_length(delete_token_hash) = 64)
);

create index if not exists results_created_at_idx on public.results (created_at desc);
create index if not exists results_consent_idx on public.results (research_consent) where research_consent;

create table if not exists public.feedback (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  module      text not null check (module in ('mbti', 'socionics', 'bigfive', 'eneagrama', 'ap')),
  result_code text check (char_length(result_code) <= 60),
  rating      text not null check (rating in ('bateu', 'parcial', 'nao')),
  self_type   text check (char_length(self_type) <= 40),
  comment     text check (char_length(comment) <= 500),
  app_version text
);

-- Palpite declarado antes do resultado (peça 1). Idempotente: o arquivo é reaplicado a cada build.
alter table public.feedback add column if not exists self_type_before boolean;

-- Revisões e escolhas da pessoa (contestação): só contagem e escolha, nunca o motivo.
alter table public.results add column if not exists choices jsonb;

-- Estatística anônima das contestações (opcional): módulo, parte, códigos e contagem. Nunca o motivo.
create table if not exists public.contests (
  id             bigint generated always as identity primary key,
  created_at     timestamptz not null default now(),
  module         text not null check (module in ('mbti', 'socionics', 'eneagrama', 'ap')),
  part           text not null check (part in ('EI', 'SN', 'TF', 'JP', 'tipo', 'instinto', 'ordem')),
  official_code  text not null check (char_length(official_code) <= 8),
  chosen_code    text not null check (char_length(chosen_code) <= 8),
  revised_count  int not null check (revised_count between 0 and 200),
  app_version    text
);

-- Bancos criados antes do teste de Sociônica: acrescenta o módulo às listas aceitas.
-- As linhas antigas de MBTI continuam válidas.
alter table public.feedback drop constraint if exists feedback_module_check;
alter table public.feedback add constraint feedback_module_check
  check (module in ('mbti', 'socionics', 'bigfive', 'eneagrama', 'ap'));
alter table public.contests drop constraint if exists contests_module_check;
alter table public.contests add constraint contests_module_check
  check (module in ('mbti', 'socionics', 'eneagrama', 'ap'));

create index if not exists feedback_module_idx on public.feedback (module, created_at desc);

alter table public.results enable row level security;
alter table public.feedback enable row level security;
alter table public.contests enable row level security;

-- Médias da comunidade (Big Five), só de quem autorizou e sem alerta grave de qualidade.
create or replace view public.bigfive_norms with (security_invoker = true) as
select
  count(*)::int                                as n,
  avg((bigfive ->> 'O')::float8)               as o_mean,
  stddev_samp((bigfive ->> 'O')::float8)       as o_sd,
  avg((bigfive ->> 'C')::float8)               as c_mean,
  stddev_samp((bigfive ->> 'C')::float8)       as c_sd,
  avg((bigfive ->> 'E')::float8)               as e_mean,
  stddev_samp((bigfive ->> 'E')::float8)       as e_sd,
  avg((bigfive ->> 'A')::float8)               as a_mean,
  stddev_samp((bigfive ->> 'A')::float8)       as a_sd,
  avg((bigfive ->> 'N')::float8)               as n_mean,
  stddev_samp((bigfive ->> 'N')::float8)       as n_sd
from public.results
where research_consent
  and bigfive is not null
  and coalesce(quality ->> 'bigfive', 'ok') <> 'baixa';

-- Médias por pergunta da Sociônica, a favor da frase A (0 a 3 vira +1,5 a -1,5): calibram o teste. Só de quem
-- autorizou, sem alerta grave de qualidade e na versão atual das perguntas.
create or replace view public.socionics_norms with (security_invoker = true) as
select
  a.key                          as item,
  count(*)::int                  as n,
  avg(1.5 - a.value::float8)     as mean
from public.results r
cross join lateral jsonb_each_text(r.answers -> 'socionics') a
where r.research_consent
  and r.modules -> 'socionics' ->> 'version' = 'socionica-2'
  and coalesce(r.quality ->> 'socionics', 'ok') <> 'baixa'
group by a.key;

-- Permissões explícitas (não dependem dos padrões do projeto). Os papéis só existem no
-- Supabase; num PostgreSQL comum (desenvolvimento local) este bloco simplesmente não faz nada.
do $$
declare
  fn regprocedure;
begin
  -- Função do Supabase que liga RLS automaticamente em tabelas novas (SECURITY DEFINER).
  -- Ninguém de fora precisa chamá-la: tira a permissão das chaves públicas.
  if exists (select 1 from pg_roles where rolname = 'anon')
     and exists (select 1 from pg_roles where rolname = 'authenticated') then
    for fn in
      select p.oid::regprocedure
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = 'rls_auto_enable'
    loop
      execute format('revoke execute on function %s from public, anon, authenticated', fn);
    end loop;
  end if;

  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.results, public.feedback, public.contests, public.bigfive_norms, public.socionics_norms from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on public.results, public.feedback, public.contests, public.bigfive_norms, public.socionics_norms from authenticated;
  end if;
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant usage on schema public to service_role;
    grant select, insert, update, delete on public.results, public.feedback, public.contests to service_role;
    grant select on public.bigfive_norms, public.socionics_norms to service_role;
    grant usage, select on all sequences in schema public to service_role;
  end if;
end
$$;

-- Avisa a API do Supabase (PostgREST) para enxergar as tabelas na hora.
notify pgrst, 'reload schema';

commit;
