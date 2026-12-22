import Link from 'next/link';
import type { ResultLabels } from '@/lib/data/labels';
import { fichaHref, seloText, SYSTEM_BY_ID } from '@/lib/data/systems';
import { sloanCode, sloanOptions } from '@/lib/sloan';
import { communityPercentile } from '@/lib/scoring/bigfive';
import { pct } from '@/lib/site';
import { letterChances } from '@/lib/socionics';
import type { ApAspect, ApSummary, BigFiveSummary, EnneaSummary, Norms, SocionicsSummary } from '@/lib/types';
import { ModuleBadge } from '../art';
import { AxisBar, ProbList, VerdictTag } from './common';

const fmt = (x: number, d = 1) => x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

// ---------------------------------------------------------------- Big Five

export function BigFiveResult({ s, labels, norms }: { s: BigFiveSummary; labels: ResultLabels; norms?: Norms | null }) {
  const hasNorms = Boolean(norms && norms.n >= 100);
  return (
    <>
      <div className="result-head">
        <div className="result-id">
          <ModuleBadge id="bigfive" />
          <div>
            <p className="eyebrow">Big Five · IPIP-50 · selo {seloText(SYSTEM_BY_ID.bigfive.basis)}</p>
            <p className="verdict-code" style={{ fontSize: 'clamp(2rem, 7vw, 3rem)' }}>
              {s.factors.map((f) => `${f.factor}${Math.round(f.pct)}`).join(' · ')}
            </p>
            <p className="verdict-line">
              Cinco dimensões contínuas — não existe “tipo” aqui. A faixa colorida mostra onde sua média verdadeira
              provavelmente está (intervalo de 95%).
            </p>
            <p className="axis-note">
              Equivalente na notação SLOAN (SimilarMinds): <strong className="mono">{sloanCode(s)}</strong> — só uma
              tradução em letras; “x” marca traço perto do meio, que pode virar qualquer letra ao refazer o teste.
            </p>
            {sloanCode(s).includes('x') && (
              <p className="axis-note">
                Possibilidades:{' '}
                {sloanOptions(s)
                  .map((o) => `${o.code} ${o.p < 0.01 ? '<1' : Math.round(o.p * 100)}%`)
                  .join(' · ')}
              </p>
            )}
          </div>
        </div>
      </div>
      {s.factors.map((f) => {
        const info = labels.factors[f.factor];
        const perc = communityPercentile(f.factor, f.mean, norms ?? null);
        const sideText =
          f.side === 'acima'
            ? 'acima do meio da escala'
            : f.side === 'abaixo'
              ? 'abaixo do meio da escala'
              : 'perto do meio da escala';
        return (
          <div key={f.factor} style={{ marginBottom: 6 }}>
            <h3 style={{ marginBottom: 4 }}>
              <Link href={fichaHref.bigfive(f.factor)}>
                {info.name} ({f.factor})
              </Link>
            </h3>
            <AxisBar
              left={info.low}
              right={info.high}
              position={f.pct}
              range={f.ciPct}
              label={`${info.name}: ${fmt(f.pct, 0)} de 100`}
            />
            <p className="axis-note">
              Média {fmt(f.mean, 2)} de 5 · faixa provável {fmt(f.ci[0], 2)}–{fmt(f.ci[1], 2)} ·{' '}
              <strong>{sideText}</strong>
              {perc !== null && <> · percentil {perc} na comunidade do site</>}
            </p>
          </div>
        );
      })}
      <div className="notice notice-info">
        <strong>Como ler</strong>
        <p>
          {hasNorms
            ? `Os percentis comparam você com ${norms!.n} pessoas que fizeram o teste aqui e autorizaram o uso anônimo — uma amostra de voluntários, não representativa da população.`
            : 'Ainda não há normas populacionais para esta tradução. As posições são relativas à escala (de 1 a 5), não às outras pessoas. Quando houver respostas anônimas suficientes, o site mostrará percentis da comunidade.'}{' '}
          Lembre que Neuroticismo alto não é diagnóstico: é uma tendência a sentir emoções negativas com mais
          intensidade.
        </p>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Eneagrama

export function EnneaResult({ s, labels }: { s: EnneaSummary; labels: ResultLabels }) {
  const second = s.types[1];
  const wingOk = s.wing && s.wing.p >= 0.6;
  const topInst = s.instincts[0];
  const instOk = topInst.p >= 0.6;
  const subName = labels.ennea[String(s.top)]?.subtypes[topInst.inst];
  const code = wingOk ? `${s.top}w${s.wing!.type}` : String(s.top);

  return (
    <>
      <div className="result-head">
        <div className="result-id">
          <ModuleBadge id="eneagrama" />
          <div>
            <p className="eyebrow">Eneagrama · selo {seloText(SYSTEM_BY_ID.eneagrama.basis)}</p>
            <p className="verdict-code">
              {s.verdict === 'inconclusivo' ? `${s.top} ou ${second.type}?` : `Tipo ${code}`}
            </p>
            <p className="verdict-line">
              {s.verdict === 'claro' && (
                <>
                  Tipo <strong>{s.top}</strong> — {labels.ennea[String(s.top)]?.title} ({pct(s.topP)}).
                </>
              )}
              {s.verdict === 'provavel' && (
                <>
                  Provavelmente Tipo <strong>{s.top}</strong> ({pct(s.topP)}); Tipo <strong>{second.type}</strong> (
                  {pct(second.p)}) ainda é uma hipótese real.
                </>
              )}
              {s.verdict === 'inconclusivo' && (
                <>
                  Nenhum tipo se destacou o bastante. Os mais prováveis são <strong>{s.top}</strong> ({pct(s.topP)}) e{' '}
                  <strong>{second.type}</strong> ({pct(second.p)}). Leia as duas fichas e veja qual motivação é mais
                  sua.
                </>
              )}
            </p>
          </div>
        </div>
        <VerdictTag verdict={s.verdict} />
      </div>

      <h3>Probabilidade de cada tipo</h3>
      <ProbList
        items={s.types.slice(0, 5).map((t) => ({
          key: String(t.type),
          label: `Tipo ${t.type}`,
          p: t.p,
          href: fichaHref.eneagrama(t.type),
          title: labels.ennea[String(t.type)]?.title,
        }))}
      />

      <div className="grid-2" style={{ marginTop: 20 }}>
        <div>
          <h3>Asa</h3>
          <p>
            {s.wing ? (
              wingOk ? (
                <>
                  Asa <strong>{s.wing.type}</strong> ({pct(s.wing.p)} contra a outra asa).
                </>
              ) : (
                <>Asa indefinida: os dois vizinhos ficaram muito próximos.</>
              )
            ) : (
              '—'
            )}
          </p>
          <h3>Subtipo</h3>
          <p>
            <strong>
              {topInst.inst.toUpperCase()}
              {s.top}
            </strong>
            {subName ? ` · ${subName}` : ''} — {pct(s.subtype.p)} de chance para a combinação exata (tipo × instinto).
          </p>
        </div>
        <div>
          <h3>Instinto dominante</h3>
          <ProbList
            color="alt"
            items={s.instincts.map((i) => ({
              key: i.inst,
              label: i.inst.toUpperCase(),
              p: i.p,
              href: fichaHref.instinto(i.inst),
              title: labels.instincts[i.inst],
            }))}
          />
          <p className="axis-note">
            {instOk ? 'Ordem mais provável: ' : 'Instinto pouco definido. Ordens mais prováveis: '}
            {s.stacks
              .slice(0, 2)
              .map((st) => `${st.order.map((o) => o.toUpperCase()).join('/')} (${pct(st.p)})`)
              .join(' · ')}
          </p>
        </div>
      </div>
      <div className="btn-row" style={{ marginTop: 8 }}>
        <Link href={fichaHref.eneagrama(s.top)} className="btn btn-small">
          Ler a ficha do Tipo {s.top}
        </Link>
        {s.verdict !== 'claro' && (
          <Link href={fichaHref.eneagrama(second.type)} className="btn btn-small">
            Comparar com o Tipo {second.type}
          </Link>
        )}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Psicosofia

const ASPECT_ORDER: ApAspect[] = ['V', 'L', 'E', 'F'];

export function ApResult({ s, labels }: { s: ApSummary; labels: ResultLabels }) {
  const second = s.ranking[1];
  return (
    <>
      <div className="result-head">
        <div className="result-id">
          <ModuleBadge id="ap" />
          <div>
            <p className="eyebrow">Psicosofia (AP) · selo {seloText(SYSTEM_BY_ID.ap.basis)}</p>
            <p className="verdict-code">{s.top}</p>
            <p className="verdict-line">
              {s.verdict === 'inconclusivo' ? (
                <>
                  Hipótese mais forte: <strong>{s.top}</strong> ({pct(s.topP)}), seguida de{' '}
                  <strong>{second.code}</strong> ({pct(second.p)}). Com 4 situações por aspecto, a incerteza ainda é
                  grande.
                </>
              ) : (
                <>
                  <strong>{s.top}</strong> — {labels.ap[s.top]} ({pct(s.topP)}).
                </>
              )}
            </p>
          </div>
        </div>
        <VerdictTag verdict={s.verdict} />
      </div>
      <h3>Os tipos mais prováveis</h3>
      <ProbList
        items={s.ranking.slice(0, 5).map((r) => ({
          key: r.code,
          label: r.code,
          p: r.p,
          href: fichaHref.ap(r.code),
          title: labels.ap[r.code],
        }))}
      />
      <details className="details">
        <summary>Suas escolhas por aspecto</summary>
        <div style={{ overflowX: 'auto' }}>
          <table className="counts-table">
            <thead>
              <tr>
                <th scope="col">Aspecto</th>
                <th scope="col">1ª</th>
                <th scope="col">2ª</th>
                <th scope="col">3ª</th>
                <th scope="col">4ª</th>
              </tr>
            </thead>
            <tbody>
              {ASPECT_ORDER.map((a) => (
                <tr key={a}>
                  <th scope="row">{labels.aspects[a]}</th>
                  {s.counts[a].map((c, i) => (
                    <td key={i}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="axis-note">
          Cada linha mostra quantas vezes você escolheu a reação típica de cada posição. Como o tipo exige uma posição
          diferente para cada aspecto, o cálculo procura a combinação que melhor explica o conjunto.
        </p>
      </details>
      <div className="btn-row" style={{ marginTop: 16 }}>
        <Link href={fichaHref.ap(s.top)} className="btn btn-small">
          Ler a ficha {s.top}
        </Link>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Auditoria cruzada

const CROSS: { axis: string; factor: 'E' | 'O' | 'A' | 'C'; highLetter: string; text: string }[] = [
  { axis: 'EI', factor: 'E', highLetter: 'E', text: 'E/I × Extroversão' },
  { axis: 'SN', factor: 'O', highLetter: 'N', text: 'S/N × Abertura' },
  { axis: 'TF', factor: 'A', highLetter: 'F', text: 'T/F × Amabilidade' },
  { axis: 'JP', factor: 'C', highLetter: 'J', text: 'J/P × Conscienciosidade' },
];

/** Abaixo desta chance a letra não entra na comparação. */
const LETTER_UNDECIDED = 0.7;

export function CrossCheck({ socionics, bigfive }: { socionics: SocionicsSummary; bigfive: BigFiveSummary }) {
  const letters = letterChances(socionics);
  const rows = CROSS.map((c) => {
    const { first, second, pFirst } = letters.find((a) => a.axis === c.axis)!;
    const prob = Math.max(pFirst, 1 - pFirst);
    const axis = { first, second, prob, letter: pFirst >= 0.5 ? first : second, open: prob < LETTER_UNDECIDED };
    const factor = bigfive.factors.find((f) => f.factor === c.factor)!;
    let status: 'concordam' | 'divergem' | 'neutro';
    if (axis.open || factor.side === 'meio') status = 'neutro';
    else {
      const high = axis.letter === c.highLetter;
      status = high === (factor.side === 'acima') ? 'concordam' : 'divergem';
    }
    return { ...c, axis, factor, status };
  });
  const tagClass = { concordam: 'tag tone-green', divergem: 'tag tag-yellow', neutro: 'tag' };
  return (
    <>
      <p>
        Pesquisas encontram correlações moderadas a fortes entre as letras do MBTI e quatro fatores do Big Five (McCrae
        &amp; Costa, 1989; Furnham, 1996). Aqui o seu tipo da Sociônica entra pelo equivalente do MBTI, então a
        comparação é aproximada, e <strong>nenhum resultado é alterado</strong> por isso.
      </p>
      <div style={{ overflowX: 'auto' }}>
        <table className="facts">
          <thead>
            <tr>
              <th scope="col">Par</th>
              <th scope="col">Letra equivalente</th>
              <th scope="col">Big Five</th>
              <th scope="col">Leitura</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.text}>
                <td>{r.text}</td>
                <td>
                  {r.axis.open ? `${r.axis.first}/${r.axis.second}?` : r.axis.letter} (
                  {pct(r.axis.prob)})
                </td>
                <td>
                  {r.factor.factor} {Math.round(r.factor.pct)}/100 ({r.factor.side})
                </td>
                <td>
                  <span className={tagClass[r.status]}>{r.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="axis-note">
        “Divergem” não quer dizer erro: pode indicar uma pergunta lida de outro jeito, um contexto específico ou uma
        diferença real entre os modelos. Vale reler as perguntas dos dois lados. Se precisar escolher em qual confiar,
        dê mais peso ao Big Five: ele tem evidência consolidada (selo A), e a Sociônica não tem validação (selo D).
      </p>
    </>
  );
}
