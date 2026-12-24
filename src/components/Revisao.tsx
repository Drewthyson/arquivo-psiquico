'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  contestLeituras,
  contestPayload,
  isContestModule,
  isContestPart,
  MAX_REASON,
  neighborsForPart,
  officialCode,
  otherOptions,
  partItems,
  partValue,
  previewResult,
  towardItems,
  type ReviewItem,
} from '@/lib/contest';
import { chanceText, declaredLabel } from '@/lib/declared';
import { fetchJson } from '@/lib/http';
import { MODULES } from '@/lib/modules';
import { mbtiOf } from '@/lib/socionics';
import { loadVerifiedResults, saveChoice, saveRevision } from '@/lib/storage';
import type { Answers, ContestModule, EnneaSummary, ModuleResult, ResultsMap } from '@/lib/types';
import { HalfGuide } from './HalfGuide';

const OTHER = '__outro';

/** Resultado inteiro do módulo com a chance: "ISTP 71%" ou "Tipo 8 · sp 40%". */
function fullText(r: ModuleResult): string {
  const p = r.module === 'eneagrama' ? (r.summary as EnneaSummary).subtype.p : (r.summary as { topP: number }).topP;
  return `${declaredLabel(r.module, officialCode(r))} ${chanceText(p)}`;
}

/** Nome do tipo na lista de escolha; na Sociônica vem com o equivalente do MBTI. */
function optionText(module: ContestModule, code: string): string {
  return module === 'socionics' ? `${code} · ${mbtiOf(code)} no MBTI` : declaredLabel(module, code);
}

function ItemGroup({ item, value, onPick }: { item: ReviewItem; value: number; onPick: (v: number) => void }) {
  const id = `rv-${item.id}`;
  return (
    <div className="question">
      <p id={id}>
        <b>{item.prompt}</b>
      </p>
      <div className="choice-list" role="radiogroup" aria-labelledby={id}>
        {item.options.map((o) => (
          <label key={o.value} className="check">
            <input type="radio" name={id} checked={value === o.value} onChange={() => onPick(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function BadInput() {
  return (
    <div className="notice notice-warn" style={{ marginTop: 36 }}>
      <p>Não há o que revisar aqui.</p>
      <p>
        <Link href="/resultado">Voltar ao dossiê</Link>
      </p>
    </div>
  );
}

/**
 * Revisão de uma parte do resultado: primeiro as respostas que mais empurraram para ela, com prévia
 * antes de salvar; por último, marcar o próprio tipo. Nada muda até a pessoa salvar.
 * `initialResults` só serve para os testes; no site os resultados vêm do navegador.
 */
export function Revisao({
  modulo,
  parte,
  initialResults,
}: {
  modulo: string;
  parte: string | undefined;
  initialResults?: ResultsMap;
}) {
  const [results, setResults] = useState<ResultsMap | null>(initialResults ?? null);
  const [edits, setEdits] = useState<Answers>({});
  const [showAll, setShowAll] = useState(false);
  const [lastResort, setLastResort] = useState(false);
  const [picked, setPicked] = useState('');
  const [other, setOther] = useState('');
  const [reason, setReason] = useState('');
  const [send, setSend] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'bad' | 'info'; text: string } | null>(null);

  useEffect(() => {
    if (!initialResults) setResults(loadVerifiedResults());
  }, [initialResults]);

  if (!results) return <p className="muted mono">Abrindo suas respostas…</p>;
  if (!isContestModule(modulo) || !isContestPart(modulo, parte)) return <BadInput />;
  const r = results[modulo];
  if (!r) return <BadInput />;
  const module = modulo;
  const part = parte;

  const value = partValue(r, part);
  const toward = towardItems(r, part);
  const towardIds = new Set(toward.map((i) => i.id));
  const rest = partItems(r, part).filter((i) => !towardIds.has(i.id));
  const changed = Object.keys(edits).length > 0;
  const preview = changed ? previewResult(r, edits) : null;
  const back = `/resultado#${module}`;

  const setAnswer = (id: string, v: number) =>
    setEdits((prev) => {
      const next = { ...prev };
      if (v === r.answers[id]) delete next[id];
      else next[id] = v;
      return next;
    });
  const answerOf = (id: string) => edits[id] ?? r.answers[id];

  const save = () => {
    const res = saveRevision(module, edits);
    if (!res.ok) {
      setMsg({ kind: 'bad', text: 'Não foi possível salvar a revisão neste navegador.' });
      return;
    }
    window.location.assign(`/resultado?revisado=${module}${res.droppedChoice ? '&chegou=1' : ''}#${module}`);
  };

  const openLastResort = () => {
    setEdits({});
    setLastResort(true);
  };

  const neighbors = lastResort ? neighborsForPart(r, part) : [];
  const leituras = lastResort ? contestLeituras(results, module, neighbors) : [];
  const others = lastResort ? otherOptions(r, part) : [];
  const chosen = picked === OTHER ? other : picked;

  const mark = async () => {
    if (!chosen) return;
    setMsg(null);
    if (!saveChoice(module, part, chosen, reason)) {
      setMsg({ kind: 'bad', text: 'Não foi possível salvar a escolha neste navegador.' });
      return;
    }
    if (send) {
      setBusy(true);
      try {
        await fetchJson('/api/contests', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(contestPayload(r, part, chosen)),
        });
      } catch (e) {
        // A escolha já está salva: o envio que falhou não bloqueia nada.
        setBusy(false);
        setSaved(true);
        setMsg({
          kind: 'info',
          text: `Sua escolha foi salva. O envio anônimo não foi: ${e instanceof Error ? e.message : 'erro inesperado.'}`,
        });
        return;
      }
    }
    window.location.assign(back);
  };

  return (
    <>
      <section style={{ marginTop: 36 }}>
        <p className="eyebrow">Revisão · {MODULES[module].title}</p>
        <h1>
          Você tirou <strong>{value.label}</strong> ({chanceText(value.p)})
        </h1>
        <p>
          Seu resultado vem das suas respostas. Estas foram as que mais empurraram para ele. Mude só o que você marcou
          mal.
        </p>
        {module === 'socionics' && <HalfGuide />}
      </section>

      {toward.length === 0 && <p className="muted">Nenhuma resposta empurrou forte para esse resultado.</p>}
      {toward.map((item) => (
        <ItemGroup key={item.id} item={item} value={answerOf(item.id)} onPick={(v) => setAnswer(item.id, v)} />
      ))}

      {rest.length > 0 && (
        <div className="btn-row" style={{ marginTop: 16 }}>
          <button type="button" className="btn btn-small btn-link" aria-expanded={showAll} onClick={() => setShowAll((s) => !s)}>
            {showAll ? 'esconder as outras' : 'ver todas desse grupo'}
          </button>
        </div>
      )}
      {showAll &&
        rest.map((item) => (
          <ItemGroup key={item.id} item={item} value={answerOf(item.id)} onPick={(v) => setAnswer(item.id, v)} />
        ))}

      {preview && (
        <div className="notice notice-info" role="status">
          <p>
            Com essas mudanças: <b className="choice-pick">{fullText(preview)}</b> (antes {fullText(r)})
          </p>
        </div>
      )}

      <div className="btn-row" style={{ marginTop: 20 }}>
        <button type="button" className="btn btn-primary" disabled={!changed} onClick={save}>
          Salvar revisão
        </button>
        <Link href={back} className="btn">
          Descartar
        </Link>
        {!lastResort && (
          <button type="button" className="btn btn-link" onClick={openLastResort}>
            {changed ? 'Ainda não me reconheço (as mudanças não salvas serão descartadas)' : 'Ainda não me reconheço'}
          </button>
        )}
      </div>

      {lastResort && (
        <section className="result-block" aria-labelledby="ultimo-recurso" style={{ marginTop: 28 }}>
          <h2 id="ultimo-recurso">Marcar a sua leitura</h2>
          <p>O resultado pelas respostas continua guardado e aparece riscado ao lado da sua escolha.</p>

          <p id="vizinhos">
            <b>Seus vizinhos pelas respostas</b>
          </p>
          <div className="choice-list" role="radiogroup" aria-labelledby="vizinhos">
            {neighbors.map((n) => (
              <label key={n.code} className="check">
                <input type="radio" name="escolha" checked={picked === n.code} onChange={() => setPicked(n.code)} />
                <span>
                  {optionText(module, n.code)} ({chanceText(n.p)})
                </span>
              </label>
            ))}
            <label className="check">
              <input type="radio" name="escolha" checked={picked === OTHER} onChange={() => setPicked(OTHER)} />
              <span>Outro tipo…</span>
            </label>
          </div>
          {picked === OTHER && (
            <div className="field">
              <label htmlFor="outro-tipo">Outro tipo</label>
              <select id="outro-tipo" value={other} onChange={(e) => setOther(e.target.value)}>
                <option value="">Escolha…</option>
                {others.map((c) => (
                  <option key={c} value={c}>
                    {optionText(module, c)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {leituras.length > 0 && (
            <>
              <p>
                <b>Leituras da comunidade</b>
              </p>
              <ul>
                {leituras.map((l) => (
                  <li key={l.id}>
                    <Link href="/leituras">{l.titulo}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          <div className="field">
            <label htmlFor="motivo">Por que (só você vê)</label>
            <textarea id="motivo" maxLength={MAX_REASON} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>

          <label className="check">
            <input type="checkbox" checked={send} onChange={(e) => setSend(e.target.checked)} />
            <span>Enviar anonimamente para melhorar o teste</span>
          </label>

          <div className="btn-row" style={{ marginTop: 16 }}>
            <button type="button" className="btn btn-primary" disabled={!chosen || busy || saved} onClick={mark}>
              {busy
                ? 'Salvando…'
                : changed
                  ? 'Marcar como minha leitura (as mudanças não salvas serão descartadas)'
                  : 'Marcar como minha leitura'}
            </button>
          </div>
        </section>
      )}

      {msg && (
        <div className={`notice ${msg.kind === 'bad' ? 'notice-bad' : 'notice-info'}`} role={msg.kind === 'bad' ? 'alert' : 'status'}>
          <p>{msg.text}</p>
          {saved && (
            <p>
              <Link href={back}>Voltar ao dossiê →</Link>
            </p>
          )}
        </div>
      )}
    </>
  );
}
