import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { QualityNotice } from '@/components/results/common';
import { ChoiceMark } from '@/components/results/ChoiceMark';
import { ModuleBody } from '@/components/results/ModuleBody';
import { CrossCheck } from '@/components/results/ModuleResults';
import { isContestModule } from '@/lib/contest';
import { getResultLabels } from '@/lib/data/labels';
import { MODULE_IDS, MODULES } from '@/lib/modules';
import { getNorms } from '@/lib/server/norms';
import { parseChoices, readSharedModules, SHARE_ID_RE } from '@/lib/share';
import { getSupabase, isMissingColumn, isMissingTable } from '@/lib/supabase-server';
import { systemTone } from '@/lib/tone';
import type { ModuleResult } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Dossiê compartilhado',
  robots: { index: false, follow: false },
};

function Unavailable({ text }: { text: string }) {
  return (
    <div className="container narrow" style={{ padding: '48px 16px' }}>
      <h1>Dossiê indisponível</h1>
      <div className="notice notice-warn">
        <p>{text}</p>
      </div>
      <Link href="/teste" className="btn btn-primary">
        Fazer os testes
      </Link>
    </div>
  );
}

export default async function SharedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!SHARE_ID_RE.test(id)) notFound();

  const db = getSupabase();
  if (!db) return <Unavailable text="O salvamento online não está ativado neste site." />;

  type Row = { created_at: string; modules: unknown; choices?: unknown };
  let { data, error } = (await db.from('results').select('created_at, modules, choices').eq('id', id).maybeSingle()) as {
    data: Row | null;
    error: { code?: string; message?: string } | null;
  };
  if (isMissingColumn(error)) {
    // Banco sem a migração de `choices`: abre o dossiê sem elas.
    const retry = await db.from('results').select('created_at, modules').eq('id', id).maybeSingle<Row>();
    ({ data, error } = retry);
  }
  if (error) {
    console.error('[r/:id]', error.code, error.message);
    return (
      <Unavailable
        text={
          isMissingTable(error)
            ? 'O banco de dados ainda está sendo preparado.'
            : 'Não conseguimos abrir este dossiê agora. Tente de novo em alguns minutos.'
        }
      />
    );
  }
  if (!data) notFound();

  const { modules, outdated } = readSharedModules(data.modules);
  const ids = MODULE_IDS.filter((m) => modules[m]);
  // Nunca confia no que está guardado.
  const choices = parseChoices(data.choices, modules);
  const labels = getResultLabels();
  const norms = modules.bigfive ? await getNorms().catch(() => null) : null;
  const created = new Date(String(data.created_at));

  return (
    <div className="container">
      <section className="page-head">
        <p className="mast">Dossiê compartilhado</p>
        <div className="kicker">
          <span className="tag">Salvo em {created.toLocaleDateString('pt-BR')}</span>
        </div>
        <h1>Dossiê nº {id}</h1>
        <p style={{ maxWidth: 720 }}>
          Resultados calculados pelo servidor a partir das respostas originais. As porcentagens são probabilidades, não
          certezas.
        </p>
      </section>

      {outdated.length > 0 && (
        <div className="notice notice-warn">
          <p>
            {outdated.join(', ')}: calculado por uma versão anterior do teste e não pode ser exibido.
          </p>
        </div>
      )}

      {ids.map((mid) => {
        const r = modules[mid]!;
        const entry = isContestModule(mid) ? choices[mid] : undefined;
        return (
          <article key={mid} id={mid} className={`result-block tone-${systemTone(mid)}`}>
            {entry && <ChoiceMark result={r} revised={entry.revised} choice={entry.choice} audience="public" />}
            <ModuleBody result={r} labels={labels} norms={norms} />
            <QualityNotice quality={r.quality} />
          </article>
        );
      })}

      {modules.socionics && modules.bigfive && (
        <section className="result-block" aria-labelledby="auditoria">
          <p className="eyebrow">Auditoria cruzada · só informativa</p>
          <h2 id="auditoria">Sociônica × Big Five</h2>
          <CrossCheck socionics={modules.socionics.summary} bigfive={modules.bigfive.summary} />
        </section>
      )}

      <div className="btn-row no-print" style={{ marginTop: 24 }}>
        <Link href="/teste" className="btn btn-primary">
          Fazer os testes
        </Link>
        <Link href="/metodologia" className="btn">
          Como os resultados são calculados
        </Link>
      </div>
    </div>
  );
}
