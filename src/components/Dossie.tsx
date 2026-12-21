'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CONTEST_PARTS, isContestModule, officialCode } from '@/lib/contest';
import type { ResultLabels } from '@/lib/data/labels';
import type { LeituraSystem } from '@/lib/leituras';
import { MODULE_IDS, MODULES } from '@/lib/modules';
import { clearChoice, isPersistent, loadVerifiedResults, removeResult } from '@/lib/storage';
import type { ContestModule, ModuleId, Norms, ResultsMap, StoredResult } from '@/lib/types';
import { ExportImport } from './ExportImport';
import { FeedbackBox } from './FeedbackBox';
import { QualityNotice } from './results/common';
import { DeclaredCard } from './results/DeclaredCard';
import { LeiturasCard } from './results/LeiturasCard';
import { ModuleBody } from './results/ModuleBody';
import { ChoiceMark } from './results/ChoiceMark';
import { CrossCheck } from './results/ModuleResults';
import { SafeBlock } from './results/SafeBlock';
import { ShareBox } from './ShareBox';

/** "Não me reconheço nisso": no MBTI e no Eneagrama abre a escolha da parte; na Psicosofia vai direto. */
function ContestLinks({ id, result }: { id: ContestModule; result: StoredResult }) {
  const [open, setOpen] = useState(false);
  if (id === 'ap') {
    return (
      <Link href="/revisar/ap?parte=ordem" className="btn btn-small btn-link">
        Não me reconheço nisso
      </Link>
    );
  }
  const code = officialCode(result);
  const links =
    id === 'mbti'
      ? CONTEST_PARTS.mbti.map((axis, i) => ({ part: axis, label: code[i] }))
      : [
          { part: 'tipo', label: 'o tipo' },
          { part: 'instinto', label: 'o instinto' },
        ];
  return (
    <span className="btn-row">
      <button type="button" className="btn btn-small btn-link" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Não me reconheço nisso
      </button>
      {open && (
        <span className="mono" style={{ fontSize: '0.85rem' }}>
          {id === 'mbti' ? 'Qual letra não bate?' : 'O que não bate?'}{' '}
          {links.map((l, i) => (
            <span key={l.part}>
              {i > 0 && ' · '}
              <Link href={`/revisar/${id}?parte=${l.part}`}>{l.label}</Link>
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

/** Escolha que entra na linha à parte das leituras: a do primeiro módulo com escolha (MBTI, Eneagrama, Psicosofia). */
function choiceTopsOf(results: ResultsMap): { system: LeituraSystem; code: string } | null {
  for (const id of ['mbti', 'eneagrama', 'ap'] as const) {
    const code = results[id]?.choice?.code;
    if (code) return { system: id, code: id === 'eneagrama' ? code.slice(-1) : code };
  }
  return null;
}

export function Dossie({ labels }: { labels: ResultLabels }) {
  const [results, setResults] = useState<ResultsMap | null>(null);
  const [norms, setNorms] = useState<Norms | null>(null);
  const [persist, setPersist] = useState(true);
  const [notice, setNotice] = useState<{ revisado: boolean; chegou: boolean }>({ revisado: false, chegou: false });

  const reload = useCallback(() => setResults(loadVerifiedResults()), []);

  useEffect(() => {
    reload();
    setPersist(isPersistent());
    // Volta da página de revisão: /resultado?revisado=mbti(&chegou=1)#mbti
    const q = new URLSearchParams(window.location.search);
    setNotice({ revisado: isContestModule(q.get('revisado')), chegou: q.get('chegou') === '1' });
  }, [reload]);

  const hasBigFive = Boolean(results?.bigfive);
  useEffect(() => {
    if (!hasBigFive) return;
    const ctrl = new AbortController();
    fetch('/api/norms', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((n: Norms | null) => {
        if (n && typeof n.n === 'number' && n.factors) setNorms(n);
      })
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [hasBigFive]);

  // Depois de concluir um teste, o link chega com #modulo: rola até ele.
  const scrolled = useRef(false);
  useEffect(() => {
    if (!results || scrolled.current) return;
    scrolled.current = true;
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (!hash) return;
    // Espera o navegador/roteador terminarem a rolagem deles antes de ir até o módulo.
    const t = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }, 80);
    return () => window.clearTimeout(t);
  }, [results]);

  if (!results) {
    return <p className="muted mono">Abrindo o dossiê…</p>;
  }

  const done = MODULE_IDS.filter((id) => results[id]);
  const missing = MODULE_IDS.filter((id) => !results[id]);

  const remove = (id: ModuleId) => {
    if (!window.confirm(`Remover o resultado de ${MODULES[id].short} deste navegador?`)) return;
    removeResult(id);
    reload();
  };

  return (
    <>
      {!persist && (
        <div className="notice notice-bad">
          <strong>Este navegador não está guardando dados</strong>
          <p>Os resultados somem ao fechar a aba. Exporte o arquivo ou gere um link para não perder nada.</p>
        </div>
      )}

      {notice.revisado && (
        <div className="notice notice-info" role="status">
          <p>Revisão salva. O resultado foi recalculado.</p>
        </div>
      )}
      {notice.chegou && (
        <div className="notice notice-info" role="status">
          <p>Sua revisão chegou no tipo que você tinha escolhido.</p>
        </div>
      )}

      {done.length === 0 ? (
        <div className="empty" style={{ margin: '28px 0' }}>
          <p>Seu dossiê ainda está em branco.</p>
          <Link href="/teste" className="btn btn-primary">
            Fazer o primeiro módulo →
          </Link>
        </div>
      ) : (
        <>
          <p className="mono muted" style={{ fontSize: '0.85rem' }}>
            {done.length} de {MODULE_IDS.length} módulos concluídos · cada resultado foi recalculado agora a partir das suas
            respostas.
          </p>
          {done.map((id) => {
            const r = results[id]!;
            return (
              <article key={id} id={id} className="result-block" aria-label={`Resultado: ${MODULES[id].title}`}>
                <SafeBlock
                  fallback={
                    <div className="notice notice-bad">
                      <strong>Não foi possível exibir este módulo</strong>
                      <p>
                        Refaça o teste para gerar um resultado novo. <Link href={`/teste/${id}`}>Refazer {MODULES[id].short}</Link>
                      </p>
                    </div>
                  }
                >
                  <ModuleBody result={r} labels={labels} norms={norms} />
                  <QualityNotice quality={r.quality} />
                  <DeclaredCard result={r} />
                  {isContestModule(id) && (
                    <ChoiceMark
                      result={r}
                      revised={r.revised?.count ?? 0}
                      choice={r.choice ?? null}
                      audience="self"
                      actions={
                        <div className="btn-row no-print">
                          <button
                            type="button"
                            className="btn btn-small btn-link"
                            onClick={() => {
                              clearChoice(id);
                              reload();
                            }}
                          >
                            voltar ao oficial
                          </button>
                        </div>
                      }
                    />
                  )}
                </SafeBlock>
                <div className="btn-row no-print" style={{ justifyContent: 'space-between' }}>
                  <span className="mono muted" style={{ fontSize: '0.75rem' }}>
                    Concluído em {new Date(r.completedAt).toLocaleString('pt-BR')}
                  </span>
                  <span className="btn-row">
                    {isContestModule(id) && <ContestLinks id={id} result={r} />}
                    <Link href={`/teste/${id}`} className="btn btn-small">
                      Refazer
                    </Link>
                    <button type="button" className="btn btn-small btn-link" onClick={() => remove(id)}>
                      Remover
                    </button>
                  </span>
                </div>
              </article>
            );
          })}

          {results.mbti && results.bigfive && (
            <section className="result-block" aria-labelledby="auditoria">
              <p className="eyebrow">Auditoria cruzada · só informativa</p>
              <h2 id="auditoria">MBTI × Big Five</h2>
              <SafeBlock fallback={<p>Não foi possível montar a comparação.</p>}>
                <CrossCheck mbti={results.mbti.summary} bigfive={results.bigfive.summary} />
              </SafeBlock>
            </section>
          )}

          {[results.mbti, results.eneagrama, results.ap].filter(Boolean).length >= 2 && (
            <section className="result-block" aria-labelledby="leituras">
              <p className="eyebrow">Tipologia cruzada · só informativa</p>
              <h2 id="leituras">Como seus tipos conversam</h2>
              <SafeBlock fallback={<p>Não foi possível montar as leituras.</p>}>
                <LeiturasCard
                  summaries={{
                    mbti: results.mbti?.summary,
                    eneagrama: results.eneagrama?.summary,
                    ap: results.ap?.summary,
                  }}
                  choiceTops={choiceTopsOf(results)}
                />
              </SafeBlock>
            </section>
          )}
        </>
      )}

      {missing.length > 0 && (
        <section aria-labelledby="faltando" className="no-print">
          <div className="section-head">
            <h2 id="faltando">{done.length ? 'Ainda falta' : 'Módulos disponíveis'}</h2>
          </div>
          <div className="module-tiles">
            {missing.map((id) => (
              <div key={id} className="card module-tile">
                <span className="tag tag-ink" style={{ alignSelf: 'flex-start' }}>
                  {MODULES[id].short}
                </span>
                <p style={{ margin: 0 }}>{MODULES[id].blurb}</p>
                <Link href={`/teste/${id}`} className="btn btn-small btn-primary" style={{ marginTop: 'auto' }}>
                  Fazer agora · {MODULES[id].minutes} min
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid-2 no-print" aria-label="Ações do dossiê">
        {done.length > 0 && <ShareBox results={results} />}
        {done.length > 0 && <FeedbackBox results={results} />}
        <ExportImport hasResults={done.length > 0} onChange={reload} />
        {done.length > 0 && (
          <div className="card">
            <p className="eyebrow">Papel</p>
            <h3>Imprimir ou salvar em PDF</h3>
            <p>Gera uma versão limpa do dossiê, sem menus e botões.</p>
            <button type="button" className="btn btn-small" onClick={() => window.print()}>
              Imprimir dossiê
            </button>
          </div>
        )}
      </section>
    </>
  );
}
