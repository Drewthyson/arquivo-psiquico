import Link from 'next/link';
import type { ResultLabels } from '@/lib/data/labels';
import { fichaHref, seloText, SYSTEM_BY_ID } from '@/lib/data/systems';
import { pct } from '@/lib/site';
import { BLOCKS, contrast, ELEMENT_TEXT, mbtiOf, modelA, POSITIONS } from '@/lib/socionics';
import type { SocioElement, SocionicsSummary } from '@/lib/types';
import { ModuleBadge } from '../art';
import { ProbList, VerdictTag } from './common';

/** Média (−1,5 a +1,5) a partir da qual as respostas apontam para um lado. */
const LEANS = 0.25;

type Lean = 'sim' | 'não' | 'meio a meio';
const leanOf = (x: number): Lean => (x >= LEANS ? 'sim' : x <= -LEANS ? 'não' : 'meio a meio');

function Meter({ label, value }: { label: string; value: number }) {
  const lean = leanOf(value);
  const pos = ((value + 1.5) / 3) * 100;
  return (
    <div className="socio-meter">
      <span>{label}</span>
      <span className="socio-track" role="img" aria-label={`${label} ${lean}`}>
        <span className="mid" />
        <span className="marker" style={{ left: `${Math.min(100, Math.max(0, pos))}%` }} />
      </span>
      <span className="socio-lean" aria-hidden="true">
        {lean}
      </span>
    </div>
  );
}

function FunctionCard({ el, index, s }: { el: SocioElement; index: number; s: SocionicsSummary }) {
  const p = POSITIONS[index];
  const measured = s.elements[el];
  const strong = leanOf(measured.strength);
  const valued = leanOf(measured.value);
  // O tipo é o que melhor explica o conjunto; uma função isolada pode ir na direção contrária.
  const off = (strong !== 'meio a meio' && (strong === 'sim') !== p.strength >= 3) ||
    (valued !== 'meio a meio' && (valued === 'sim') !== p.valued);
  return (
    <li className="socio-fn">
      <p className="socio-fn-head">
        <span className="mono">
          {index + 1}. {p.name}
        </span>
        <Link href={fichaHref.funcao(el)}>
          {ELEMENT_TEXT[el].name} ({el})
        </Link>
      </p>
      <p>
        {ELEMENT_TEXT[el].about}. <span className="muted">Nesta posição: {p.text}.</span>
      </p>
      <Meter label="Sai fácil" value={measured.strength} />
      <Meter label="Pesa" value={measured.value} />
      {off && <p className="axis-note">Aqui as suas respostas não seguem o que o tipo prevê.</p>}
    </li>
  );
}

function CloseTypes({ s }: { s: SocionicsSummary }) {
  const [a, b] = s.ranking;
  const items = contrast(a.code, b.code);
  return (
    <div className="notice">
      <strong>
        {a.code} ou {b.code}: o que separa os dois
      </strong>
      <ul>
        {items.map((d) => (
          <li key={d.el}>
            <b>
              {ELEMENT_TEXT[d.el].name} ({d.el})
            </b>
            : no {a.code}, {POSITIONS[d.a].text}. No {b.code}, {POSITIONS[d.b].text}.
          </li>
        ))}
      </ul>
      <p>Veja qual descrição parece mais com o seu dia a dia.</p>
    </div>
  );
}

export function SocionicsResult({ s, labels }: { s: SocionicsSummary; labels: ResultLabels }) {
  const second = s.ranking[1];
  const info = labels.socionics[s.top];
  const mbti = mbtiOf(s.top);
  const order = modelA(s.top);

  let line: React.ReactNode;
  if (s.verdict === 'claro') {
    line = (
      <>
        Tipo mais provável: <strong>{s.top}</strong>, {info.nickname} ({pct(s.topP)}).
      </>
    );
  } else if (s.verdict === 'provavel') {
    line = (
      <>
        Provavelmente <strong>{s.top}</strong>, {info.nickname} ({pct(s.topP)}). O segundo mais provável é{' '}
        <strong>{second.code}</strong> ({pct(second.p)}).
      </>
    );
  } else {
    line = (
      <>
        Suas respostas não decidem entre os tipos. Os mais prováveis são <strong>{s.top}</strong> ({pct(s.topP)}) e{' '}
        <strong>{second.code}</strong> ({pct(second.p)}).
      </>
    );
  }

  return (
    <>
      <div className="result-head">
        <div className="result-id">
          <ModuleBadge id="socionics" />
          <div>
            <p className="eyebrow">Sociônica · selo {seloText(SYSTEM_BY_ID.socionics.basis)}</p>
            <p className="verdict-code">{s.verdict === 'inconclusivo' ? `${s.top} ou ${second.code}?` : s.top}</p>
            <p className="verdict-line">{line}</p>
            {s.verdict === 'inconclusivo' ? (
              <p className="axis-note">
                Pelas funções, {s.top} equivale a <Link href={fichaHref.mbti(mbti)}>{mbti} no MBTI</Link>, e{' '}
                {second.code}, a <Link href={fichaHref.mbti(mbtiOf(second.code))}>{mbtiOf(second.code)} no MBTI</Link>.
              </p>
            ) : (
              <p className="axis-note">
                Quadra {info.quadra} · equivale a <Link href={fichaHref.mbti(mbti)}>{mbti} no MBTI</Link>, pelas funções.
              </p>
            )}
          </div>
        </div>
        <VerdictTag verdict={s.verdict} />
      </div>

      {s.calibration ? (
        <p className="axis-note">
          Calibrado com as respostas de {s.calibration.n.toLocaleString('pt-BR')} pessoas que autorizaram o uso: o
          cálculo desconta as frases que atraem quase todo mundo.
        </p>
      ) : (
        <div className="notice">
          <strong>Teste ainda sem calibração</strong>
          <p>
            Faltam respostas de outras pessoas para descontar as frases que atraem quase todo mundo. Por enquanto, leia
            o resultado como hipótese. Para ajudar, salve um link do seu dossiê e autorize o uso anônimo das respostas.
          </p>
        </div>
      )}

      {s.verdict !== 'claro' && <CloseTypes s={s} />}

      <h3 style={{ marginTop: 24 }}>As 8 funções do {s.top}</h3>
      <p className="axis-note">
        A ordem vem do Modelo A, a teoria do tipo. As barras vêm das suas respostas: à direita, sai fácil ou pesa mais.
      </p>
      <div className="socio-blocks">
        {BLOCKS.map((block) => (
          <section key={block.name} className="socio-block" aria-labelledby={`bloco-${block.name}`}>
            <h4 id={`bloco-${block.name}`}>
              {block.name} <span className="muted">{block.text}</span>
            </h4>
            <ul>
              {order.map((el, i) =>
                POSITIONS[i].block === block.name ? <FunctionCard key={el} el={el} index={i} s={s} /> : null,
              )}
            </ul>
          </section>
        ))}
      </div>

      <h3 style={{ marginTop: 24 }}>Os tipos mais prováveis</h3>
      <ProbList
        items={s.ranking.slice(0, 5).map((r) => ({
          key: r.code,
          label: r.code,
          p: r.p,
          href: fichaHref.socionics(r.code),
          title: `${labels.socionics[r.code].nickname} · ${mbtiOf(r.code)} no MBTI`,
        }))}
      />
      <p className="axis-note">
        A chance mede o quanto as suas respostas se parecem com o que o Modelo A prevê para cada um dos 16 tipos. Ela
        supõe que a teoria esteja certa, e isso ainda não foi demonstrado por estudos independentes.
      </p>

      <div className="btn-row" style={{ marginTop: 16 }}>
        <Link href={fichaHref.socionics(s.top)} className="btn btn-small">
          Ler a ficha {s.top}
        </Link>
        {s.verdict !== 'claro' && (
          <Link href={fichaHref.socionics(second.code)} className="btn btn-small">
            Comparar com {second.code}
          </Link>
        )}
      </div>
    </>
  );
}
