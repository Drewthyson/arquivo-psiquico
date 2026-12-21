import Link from 'next/link';
import { pct } from '@/lib/site';
import type { QualityReport, Verdict } from '@/lib/types';

export interface ProbItem {
  key: string;
  label: string;
  p: number;
  href?: string;
  title?: string;
}

export function ProbList({ items, color = 'pink' }: { items: ProbItem[]; color?: 'pink' | 'blue' }) {
  const max = Math.max(...items.map((i) => i.p), 0.0001);
  return (
    <div className="prob-list">
      {items.map((i) => (
        <div className="prob-row" key={i.key} title={i.title}>
          <span className="label">{i.href ? <Link href={i.href}>{i.label}</Link> : i.label}</span>
          <span className={`bar ${color === 'blue' ? 'blue' : ''}`} aria-hidden="true">
            <span style={{ width: `${(i.p / max) * 100}%` }} />
          </span>
          <span className="value">{pct(i.p)}</span>
        </div>
      ))}
    </div>
  );
}

const VERDICT_TAG: Record<Verdict, { text: string; className: string }> = {
  claro: { text: 'Resultado claro', className: 'tag basis-empirica' },
  provavel: { text: 'Resultado provável', className: 'tag basis-teorica' },
  inconclusivo: { text: 'Inconclusivo', className: 'tag tag-yellow' },
};

export function VerdictTag({ verdict }: { verdict: Verdict }) {
  const v = VERDICT_TAG[verdict];
  return <span className={v.className}>{v.text}</span>;
}

export function QualityNotice({ quality }: { quality: QualityReport }) {
  if (quality.level === 'ok') {
    return (
      <div className="notice notice-ok">
        <strong>Qualidade das respostas: sem alertas</strong>
        <p>Ritmo e variação das respostas parecem normais.</p>
      </div>
    );
  }
  return (
    <div className={`notice ${quality.level === 'baixa' ? 'notice-bad' : 'notice-warn'}`} role="status">
      <strong>
        {quality.level === 'baixa'
          ? 'Confiabilidade baixa — recomendamos refazer com calma'
          : 'Atenção à qualidade das respostas'}
      </strong>
      <ul>
        {quality.flags.map((f) => (
          <li key={f.code}>{f.message}</li>
        ))}
      </ul>
    </div>
  );
}

/** Barra horizontal de 0 a 100 com marcador e faixa de incerteza opcional. */
export function AxisBar({
  left,
  right,
  position,
  range,
  label,
}: {
  left: string;
  right: string;
  /** 0 = extremo esquerdo, 100 = extremo direito */
  position: number;
  range?: [number, number];
  label: string;
}) {
  const clampP = (x: number) => Math.min(100, Math.max(0, x));
  return (
    <div className="axis">
      <div className="axis-labels">
        <span>{left}</span>
        <span>{right}</span>
      </div>
      <div className="axis-track" role="img" aria-label={label}>
        <span className="mid" />
        {range && (
          <span
            className="ci"
            style={{ left: `${clampP(range[0])}%`, width: `${Math.max(1, clampP(range[1]) - clampP(range[0]))}%` }}
          />
        )}
        <span className="marker" style={{ left: `${clampP(position)}%` }} />
      </div>
    </div>
  );
}
