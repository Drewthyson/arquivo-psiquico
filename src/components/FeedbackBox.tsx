'use client';

import { useEffect, useState } from 'react';
import { declaredLabel } from '@/lib/declared';
import { fetchJson } from '@/lib/http';
import { MODULE_IDS, MODULES } from '@/lib/modules';
import { resultCode } from '@/lib/result-code';
import { readLocal, writeLocal } from '@/lib/storage';
import type { ModuleId, ResultsMap } from '@/lib/types';

type Rating = 'bateu' | 'parcial' | 'nao';

const RATINGS: { v: Rating; label: string }[] = [
  { v: 'bateu', label: 'Bateu' },
  { v: 'parcial', label: 'Mais ou menos' },
  { v: 'nao', label: 'Não bateu' },
];

const SELF_HINT: Record<ModuleId, string> = {
  mbti: 'Ex.: INFP',
  bigfive: 'Ex.: me acho mais extrovertido',
  eneagrama: 'Ex.: 4w5',
  ap: 'Ex.: LVEF',
};

function Row({ id, results }: { id: ModuleId; results: ResultsMap }) {
  const r = results[id]!;
  const key = `${id}@${r.completedAt}`;
  const code = resultCode(r);
  /** Palpite declarado antes do resultado, se houver ("Não sei" não preenche nada). */
  const declared = typeof r.declared === 'string' ? declaredLabel(id, r.declared) : null;
  const [rating, setRating] = useState<Rating | null>(null);
  const [selfType, setSelfType] = useState(declared ?? '');
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const done = readLocal<Record<string, string>>('feedback') ?? {};
    setSent(Boolean(done[key]));
  }, [key]);

  async function send() {
    if (!rating) return;
    setBusy(true);
    setError(null);
    try {
      await fetchJson('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          module: id,
          code,
          rating,
          selfType: selfType.trim(),
          comment: comment.trim(),
          ...(declared ? { selfTypeBefore: selfType.trim() === declared } : {}),
        }),
      });
      const done = readLocal<Record<string, string>>('feedback') ?? {};
      writeLocal('feedback', { ...done, [key]: rating });
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível enviar.');
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="notice notice-ok">
        <p>
          <strong>{MODULES[id].short}</strong> · obrigado pelo retorno!
        </p>
      </div>
    );
  }

  return (
    <div style={{ borderTop: '1px dashed var(--muted)', padding: '12px 0' }}>
      <p style={{ margin: '0 0 8px' }}>
        <strong>{MODULES[id].short}</strong> · resultado <span className="mono">{code}</span>
      </p>
      <div className="chip-row" role="group" aria-label={`O resultado de ${MODULES[id].short} bateu com você?`}>
        {RATINGS.map((o) => (
          <button key={o.v} type="button" className="chip" aria-pressed={rating === o.v} onClick={() => setRating(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
      {rating && (declared || rating !== 'bateu') && (
        <div className="field">
          <label htmlFor={`self-${id}`}>
            {declared ? 'Seu palpite antes do resultado (pode apagar ou mudar)' : 'O que você acha que é? (opcional)'}
          </label>
          <input
            id={`self-${id}`}
            maxLength={40}
            placeholder={SELF_HINT[id]}
            value={selfType}
            onChange={(e) => setSelfType(e.target.value)}
          />
        </div>
      )}
      {rating && (
        <div className="field">
          <label htmlFor={`comment-${id}`}>Comentário (opcional, não escreva dados pessoais)</label>
          <textarea id={`comment-${id}`} rows={2} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
      )}
      {rating && (
        <button type="button" className="btn btn-small btn-blue" onClick={send} disabled={busy}>
          {busy ? 'Enviando…' : 'Enviar retorno'}
        </button>
      )}
      {error && (
        <p role="alert" style={{ color: 'var(--red)', margin: '8px 0 0' }}>
          {error}
        </p>
      )}
    </div>
  );
}

export function FeedbackBox({ results }: { results: ResultsMap }) {
  const done = MODULE_IDS.filter((id) => results[id]);
  if (done.length === 0) return null;
  return (
    <div className="card">
      <p className="eyebrow">Calibragem</p>
      <h3>O resultado bateu com você?</h3>
      <p>
        Seu retorno anônimo ajuda a encontrar perguntas confusas e a melhorar a precisão. Só enviamos o módulo, o código
        do resultado e o que você preencher aqui.
      </p>
      {done.map((id) => (
        <Row key={`${id}@${results[id]!.completedAt}`} id={id} results={results} />
      ))}
    </div>
  );
}
