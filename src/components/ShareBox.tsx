'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchJson, HttpError } from '@/lib/http';
import { shareChoices } from '@/lib/contest';
import { MODULE_IDS } from '@/lib/modules';
import { loadShare, resultsSignature, sameSignature, saveShare, type ShareInfo } from '@/lib/storage';
import type { ResultsMap } from '@/lib/types';

type Msg = { kind: 'ok' | 'bad' | 'info'; text: string } | null;

async function deleteRemote(share: ShareInfo): Promise<void> {
  try {
    await fetchJson(`/api/results/${share.id}`, { method: 'DELETE', headers: { 'x-delete-token': share.token } });
  } catch (e) {
    // 404 = já não existe no servidor: tudo certo.
    if (e instanceof HttpError && e.status === 404) return;
    throw e;
  }
}

export function ShareBox({ results }: { results: ResultsMap }) {
  const [share, setShare] = useState<ShareInfo | null>(null);
  const [origin, setOrigin] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState<'saving' | 'deleting' | null>(null);
  const [msg, setMsg] = useState<Msg>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setShare(loadShare());
    setOrigin(window.location.origin);
  }, []);

  const signature = resultsSignature(results);
  const url = share ? `${origin}/r/${share.id}` : '';
  const outdated = Boolean(share && !sameSignature(share.signature, signature));
  const count = MODULE_IDS.filter((id) => results[id]).length;

  async function create() {
    setBusy('saving');
    setMsg(null);
    try {
      if (share) {
        await deleteRemote(share).catch(() => undefined); // melhor esforço: não deixa link antigo para trás
      }
      const modules = Object.fromEntries(
        MODULE_IDS.filter((id) => results[id]).map((id) => {
          const r = results[id]!;
          return [id, { answers: r.answers, picks: r.picks, times: r.times, completedAt: r.completedAt }];
        }),
      );
      const data = await fetchJson<{ id: string; token: string }>('/api/results', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ consent, modules, choices: shareChoices(results) }),
      });
      const info: ShareInfo = { id: data.id, token: data.token, savedAt: new Date().toISOString(), signature };
      saveShare(info);
      setShare(info);
      setMsg({ kind: 'ok', text: 'Link criado. Qualquer pessoa com o link consegue ver este dossiê.' });
    } catch (e) {
      setMsg({ kind: 'bad', text: e instanceof Error ? e.message : 'Não foi possível salvar.' });
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!share) return;
    if (!window.confirm('Apagar este dossiê do servidor? O link deixará de funcionar.')) return;
    setBusy('deleting');
    setMsg(null);
    try {
      await deleteRemote(share);
      saveShare(null);
      setShare(null);
      setMsg({ kind: 'info', text: 'Dossiê apagado do servidor. Seus resultados continuam neste navegador.' });
    } catch (e) {
      setMsg({ kind: 'bad', text: e instanceof Error ? e.message : 'Não foi possível apagar.' });
    } finally {
      setBusy(null);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMsg({ kind: 'info', text: 'Não deu para copiar automaticamente. Selecione o link e copie manualmente.' });
    }
  }

  return (
    <div className="card">
      <p className="eyebrow">Guardar online (opcional)</p>
      <h3>Gerar um link do dossiê</h3>
      <p>
        Cria um endereço para você rever ou mostrar seus resultados em outro aparelho. Sem o link, nada fica online. Leia
        a <Link href="/privacidade">política de privacidade</Link>.
      </p>

      {share && (
        <>
          <div className="copy-box">
            <label className="sr-only" htmlFor="link-dossie">
              Link do dossiê
            </label>
            <input id="link-dossie" readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
            <button type="button" className="btn btn-small" onClick={copy}>
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
            <a className="btn btn-small" href={url} target="_blank" rel="noreferrer">
              Abrir
            </a>
          </div>
          {outdated && (
            <div className="notice notice-warn">
              <strong>O link está desatualizado</strong>
              <p>Você refez ou removeu algum módulo depois de criar o link. Gere um novo para incluir as mudanças.</p>
            </div>
          )}
          <details className="details">
            <summary>Código para apagar</summary>
            <p style={{ marginTop: 10 }}>
              Só este navegador sabe apagar o link. Se quiser conseguir apagar de outro lugar, guarde este código:
            </p>
            <code className="mono" style={{ wordBreak: 'break-all' }}>
              {share.token}
            </code>
          </details>
        </>
      )}

      <label className="check" style={{ marginTop: 16 }}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>
          Autorizo guardar minhas respostas de forma anônima para pesquisa, para calcular as médias da comunidade e para
          calibrar o teste de Sociônica (opcional; dá para apagar a qualquer momento).
        </span>
      </label>

      <div className="btn-row" style={{ marginTop: 16 }}>
        <button type="button" className="btn btn-primary" onClick={create} disabled={busy !== null || count === 0}>
          {busy === 'saving' ? 'Salvando…' : share ? 'Gerar novo link' : 'Gerar link'}
        </button>
        {share && (
          <button type="button" className="btn" onClick={remove} disabled={busy !== null}>
            {busy === 'deleting' ? 'Apagando…' : 'Apagar do servidor'}
          </button>
        )}
      </div>

      {msg && (
        <div
          className={`notice ${msg.kind === 'ok' ? 'notice-ok' : msg.kind === 'bad' ? 'notice-bad' : 'notice-info'}`}
          role={msg.kind === 'bad' ? 'alert' : 'status'}
        >
          <p>{msg.text}</p>
        </div>
      )}
    </div>
  );
}
