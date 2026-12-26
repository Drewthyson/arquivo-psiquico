'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { certificateDate, certificateRows, certificateUnlocked } from '@/lib/certificate';
import { CONTEST_PARTS, choiceTopsOf, isContestModule } from '@/lib/contest';
import type { ResultLabels } from '@/lib/data/labels';
import { leituraSummaries } from '@/lib/leituras';
import { MODULE_IDS, MODULES } from '@/lib/modules';
import { fetchNorms } from '@/lib/norms-client';
import {
  clearChoice,
  isPersistent,
  loadPrevious,
  loadVerifiedResults,
  outdatedResults,
  removePrevious,
  removeResult,
  retiredResults,
  type PreviousMap,
} from '@/lib/storage';
import { systemTone } from '@/lib/tone';
import type { ContestModule, ModuleId, Norms, ResultsMap } from '@/lib/types';
import { CertificateCard } from './CertificateCard';
import { ModuleHub } from './ModuleHub';
import { ExportImport } from './ExportImport';
import { Icon } from './art';
import { FeedbackBox } from './FeedbackBox';
import { QualityNotice } from './results/common';
import { ComparisonCard } from './results/ComparisonCard';
import { DeclaredCard } from './results/DeclaredCard';
import { LeiturasCard } from './results/LeiturasCard';
import { ModuleBody } from './results/ModuleBody';
import { ChoiceMark } from './results/ChoiceMark';
import { CrossCheck } from './results/ModuleResults';
import { ReviewNote } from './results/ReviewNote';
import { SafeBlock } from './results/SafeBlock';
import { ShareBox } from './ShareBox';
import { SummaryImageCard } from './SummaryImageCard';

/** "Não me reconheço nisso": no Eneagrama abre a escolha da parte; nos outros vai direto. */
function ContestLinks({ id }: { id: ContestModule }) {
  const [open, setOpen] = useState(false);
  if (id !== 'eneagrama') {
    return (
      <Link href={`/revisar/${id}?parte=${CONTEST_PARTS[id][0]}`} className="btn btn-small btn-link">
        Não me reconheço nisso
      </Link>
    );
  }
  const links = [
    { part: 'tipo', label: 'o tipo' },
    { part: 'instinto', label: 'o instinto' },
  ];
  return (
    <span className="btn-row">
      <button type="button" className="btn btn-small btn-link" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Não me reconheço nisso
      </button>
      {open && (
        <span>
          O que não bate?{' '}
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

export function Dossie({ labels }: { labels: ResultLabels }) {
  const [results, setResults] = useState<ResultsMap | null>(null);
  const [previous, setPrevious] = useState<PreviousMap>({});
  const [norms, setNorms] = useState<Norms | null>(null);
  const [persist, setPersist] = useState(true);
  const [retired, setRetired] = useState<string[]>([]);
  const [outdated, setOutdated] = useState<ModuleId[]>([]);
  const [notice, setNotice] = useState<{ revisado: boolean; chegou: boolean }>({ revisado: false, chegou: false });

  const reload = useCallback(() => {
    setResults(loadVerifiedResults());
    setPrevious(loadPrevious());
  }, []);

  useEffect(() => {
    reload();
    setPersist(isPersistent());
    setRetired(retiredResults());
    setOutdated(outdatedResults());
    // Volta da página de revisão: /resultado?revisado=socionics(&chegou=1)#socionics
    const q = new URLSearchParams(window.location.search);
    setNotice({ revisado: isContestModule(q.get('revisado')), chegou: q.get('chegou') === '1' });
    // O aviso vale só nesta visita: limpa a URL para não voltar ao atualizar nem depois de "voltar ao oficial".
    if (q.has('revisado') || q.has('chegou')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }
  }, [reload]);

  const usesNorms = Boolean(results?.bigfive || results?.socionics);
  useEffect(() => {
    if (!usesNorms) return;
    const ctrl = new AbortController();
    fetchNorms(ctrl.signal)
      .then(({ norms: n, changed }) => {
        if (n) setNorms(n);
        if (changed) reload();
      })
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [usesNorms, reload]);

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

  // Lista estável: o certificado só é redesenhado quando os resultados mudam.
  const certificate = useMemo(
    () =>
      results && certificateUnlocked(results)
        ? { rows: certificateRows(results), date: certificateDate(results) }
        : null,
    [results],
  );

  if (!results) {
    return <p className="muted mono">Abrindo o dossiê…</p>;
  }

  const done = MODULE_IDS.filter((id) => results[id]);
  const missing = MODULE_IDS.filter((id) => !results[id]);

  const remove = (id: ModuleId) => {
    const extra = previous[id] ? ' Os anteriores deste teste também serão apagados.' : '';
    if (!window.confirm(`Remover o resultado de ${MODULES[id].short} deste navegador?${extra}`)) return;
    removeResult(id);
    reload();
  };

  const clearPrevious = (id: ModuleId) => {
    if (!window.confirm(`Apagar os resultados anteriores de ${MODULES[id].short}? O atual continua guardado.`)) return;
    removePrevious(id);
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

      {retired.length > 0 && !results.socionics && (
        <div className="notice notice-info">
          <strong>O teste de MBTI deu lugar ao de Sociônica</strong>
          <p>
            Seu resultado antigo não aparece mais aqui, porque foi feito com outras perguntas.{' '}
            <Link href="/teste/socionics">Fazer o teste de Sociônica</Link>
          </p>
        </div>
      )}

      {outdated
        .filter((id) => !results[id])
        .map((id) => (
          <div key={id} className="notice notice-info">
            <strong>O teste de {MODULES[id].short} mudou</strong>
            <p>
              As perguntas são outras, e o resultado antigo não vale para elas.{' '}
              <Link href={`/teste/${id}`}>Fazer o teste novo</Link>
            </p>
          </div>
        ))}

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
        <>
          <p className="lead">Seu dossiê ainda está em branco. Escolha um teste para começar.</p>
          <ModuleHub />
        </>
      ) : (
        <>
          {certificate ? (
            <CertificateCard rows={certificate.rows} date={certificate.date} />
          ) : (
            <div className="notice certificate-locked no-print">
              <p>
                <Icon name="lock" /> <strong>Certificado:</strong>{' '}
                {missing.length === 1 ? 'falta 1 teste' : `faltam ${missing.length} testes`} para liberar.{' '}
                <Link href="/exemplo">Ver um exemplo</Link>
              </p>
            </div>
          )}
          <p className="muted">
            {done.length} de {MODULE_IDS.length} testes concluídos · cada resultado foi recalculado agora a partir das
            suas respostas.
          </p>
          {done.map((id) => {
            const r = results[id]!;
            return (
              <article
                key={id}
                id={id}
                className={`result-block tone-${systemTone(id)}`}
                aria-label={`Resultado: ${MODULES[id].title}`}
              >
                <SafeBlock
                  fallback={
                    <div className="notice notice-bad">
                      <strong>Não foi possível exibir este módulo</strong>
                      <p>
                        Refaça o teste para gerar um resultado novo.{' '}
                        <Link href={`/teste/${id}`}>Refazer {MODULES[id].short}</Link>
                      </p>
                    </div>
                  }
                >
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
                  <ModuleBody result={r} labels={labels} norms={norms} />
                  <QualityNotice quality={r.quality} />
                  <DeclaredCard result={r} />
                  {previous[id] && (
                    <ComparisonCard
                      key={r.completedAt}
                      result={r}
                      previous={previous[id]}
                      labels={labels}
                      onClear={() => clearPrevious(id)}
                    />
                  )}
                  <ReviewNote id={id} completedAt={r.completedAt} now={new Date()} />
                </SafeBlock>
                <div className="btn-row no-print" style={{ justifyContent: 'space-between' }}>
                  <span className="muted">Concluído em {new Date(r.completedAt).toLocaleString('pt-BR')}</span>
                  <span className="btn-row">
                    {isContestModule(id) && <ContestLinks id={id} />}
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

          {results.socionics && results.bigfive && (
            <section className="result-block" aria-labelledby="auditoria">
              <p className="eyebrow">Auditoria cruzada · só informativa</p>
              <h2 id="auditoria">Sociônica × Big Five</h2>
              <SafeBlock fallback={<p>Não foi possível montar a comparação.</p>}>
                <CrossCheck socionics={results.socionics.summary} bigfive={results.bigfive.summary} />
              </SafeBlock>
            </section>
          )}

          {[results.socionics, results.eneagrama, results.ap].filter(Boolean).length >= 2 && (
            <section className="result-block" aria-labelledby="leituras">
              <p className="eyebrow">Tipologia cruzada · só informativa</p>
              <h2 id="leituras">Como seus tipos conversam</h2>
              <SafeBlock fallback={<p>Não foi possível montar as leituras.</p>}>
                <LeiturasCard
                  summaries={leituraSummaries(results)}
                  choiceTops={choiceTopsOf(results)}
                />
              </SafeBlock>
            </section>
          )}
        </>
      )}

      {missing.length > 0 && done.length > 0 && (
        // A chave relê o andamento quando um resultado é removido.
        <ModuleHub key={missing.join()} title="Ainda falta" only={missing} />
      )}

      <section className="grid-2 no-print" aria-label="Ações do dossiê">
        {done.length > 0 && <ShareBox results={results} />}
        {done.length > 0 && <FeedbackBox results={results} />}
        <ExportImport hasResults={done.length > 0} onChange={reload} />
        {done.length > 0 && <SummaryImageCard results={results} />}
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
