'use client';

import Link from 'next/link';
import { useState } from 'react';
import { answersChanged, traitChanges, typeChanges, type TraitChange } from '@/lib/comparison';
import type { ResultLabels } from '@/lib/data/labels';
import { fichaHref } from '@/lib/data/systems';
import { pct } from '@/lib/site';
import type { BigFiveSummary, ContestPart, StoredResult } from '@/lib/types';
import { gapText, monthsBetween } from '@/lib/validade';

const PART_LABEL: Record<ContestPart, string> = { tipo: 'Tipo', instinto: 'Instinto', ordem: 'Ordem' };

function partHref(r: StoredResult, part: ContestPart, label: string): string {
  if (r.module === 'socionics') return fichaHref.socionics(label);
  if (r.module === 'ap') return fichaHref.ap(label);
  return part === 'instinto' ? fichaHref.instinto(label) : fichaHref.eneagrama(Number(label.slice(-1)));
}

const when = (iso: string) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

const reading = (c: TraitChange) => (!c.beyond ? 'Dentro da margem' : c.after > c.before ? 'Subiu' : 'Desceu');

function Traits({ changes, labels }: { changes: TraitChange[]; labels: ResultLabels }) {
  const moved = changes.filter((c) => c.beyond).length;
  return (
    <>
      <p>
        {moved === 0
          ? 'Nenhum traço passou da margem de erro.'
          : moved === 1
            ? 'Um traço passou da margem de erro.'
            : `${moved} traços passaram da margem de erro.`}
      </p>
      <table className="counts-table compare-table">
        <thead>
          <tr>
            <th scope="col">Traço</th>
            <th scope="col">Antes</th>
            <th scope="col">Agora</th>
          </tr>
        </thead>
        <tbody>
          {changes.map((c) => (
            <tr key={c.factor}>
              <th scope="row">
                {labels.factors[c.factor].name}{' '}
                <span data-beyond={c.beyond}>{reading(c)}</span>
              </th>
              <td>{Math.round(c.before)}</td>
              <td>{Math.round(c.after)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="axis-note">
        “Dentro da margem” não quer dizer que nada mudou. Quer dizer que a diferença é pequena demais para este teste
        separar da oscilação normal das respostas.
      </p>
    </>
  );
}

function Types({ before, after }: { before: StoredResult; after: StoredResult }) {
  const parts = typeChanges(before, after);
  const total = Object.keys(after.answers).length;
  return (
    <>
      <ul>
        {parts.map((c) => (
          <li key={c.part}>
            {/* No Eneagrama o valor já diz "Tipo 8". */}
            {!c.after.label.startsWith('Tipo') && `${PART_LABEL[c.part]}: `}
            <Link href={partHref(before, c.part, c.before.label)}>{c.before.label}</Link> ({pct(c.before.p)}) antes,{' '}
            <Link href={partHref(after, c.part, c.after.label)}>{c.after.label}</Link> ({pct(c.after.p)}) agora.
          </li>
        ))}
      </ul>
      <p>
        {answersChanged(before.answers, after.answers)} de {total} respostas ficaram diferentes.
      </p>
      {parts.some((c) => !c.same) && (
        <p className="axis-note">
          Um resultado diferente não prova que você mudou. Pode ser dúvida entre os dois, ou outro jeito de ler as
          perguntas. Leia as duas fichas e veja qual combina mais com você.
        </p>
      )}
    </>
  );
}

/**
 * Compara o resultado atual com um anterior do mesmo teste (o mais recente, ou o que a pessoa escolher).
 * Só aparece no dossiê da própria pessoa, nunca na página pública do link.
 */
export function ComparisonCard({
  result,
  previous,
  labels,
  onClear,
}: {
  result: StoredResult;
  /** Do mais novo para o mais antigo. */
  previous: StoredResult[];
  labels: ResultLabels;
  onClear: () => void;
}) {
  const [pick, setPick] = useState(0);
  const before = previous[pick] ?? previous[0];
  if (!before) return null;
  const [from, to] = [new Date(before.completedAt), new Date(result.completedAt)];
  const selectId = `anterior-${result.module}`;

  return (
    <section className="details" aria-labelledby={`comparacao-${result.module}`}>
      <h3 id={`comparacao-${result.module}`}>Antes e depois</h3>
      {previous.length > 1 ? (
        <div className="field no-print">
          <label htmlFor={selectId}>Comparar com o teste de</label>
          <select id={selectId} value={previous.indexOf(before)} onChange={(e) => setPick(Number(e.target.value))}>
            {previous.map((p, i) => (
              <option key={p.completedAt} value={i}>
                {when(p.completedAt)}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p>Comparado com o teste de {when(before.completedAt)}.</p>
      )}
      {to > from && <p>Tempo entre os dois: {gapText(from, to)}.</p>}
      {result.module === 'bigfive' ? (
        <Traits
          changes={traitChanges(before.summary as BigFiveSummary, result.summary as BigFiveSummary)}
          labels={labels}
        />
      ) : (
        <Types before={before} after={result} />
      )}
      {to > from && monthsBetween(from, to) === 0 && (
        <p className="axis-note">
          Passou menos de um mês, então o humor do dia e a lembrança das respostas podem pesar na comparação.
        </p>
      )}
      {(before.quality.level !== 'ok' || result.quality.level !== 'ok') && (
        <p className="axis-note">
          Pelo menos um dos dois testes tem alerta de qualidade. Leia a comparação com cuidado.
        </p>
      )}
      <p className="no-print">
        <button type="button" className="btn btn-small btn-link" onClick={onClear}>
          {previous.length > 1 ? `Apagar os ${previous.length} anteriores` : 'Apagar o anterior'}
        </button>
      </p>
    </section>
  );
}
