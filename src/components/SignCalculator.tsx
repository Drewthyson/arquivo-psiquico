'use client';

import Link from 'next/link';
import { useId, useMemo, useState } from 'react';
import { signDates, sunSign } from '@/lib/data/fichas/signos';

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function SignCalculator() {
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const uid = useId();

  const result = useMemo(() => {
    const d = Number(day);
    const m = Number(month);
    if (!d || !m) return null;
    if (!Number.isInteger(d) || d < 1 || d > DAYS_IN[m - 1]) return 'invalid' as const;
    return sunSign(m, d);
  }, [day, month]);

  return (
    <div className="card">
      <p className="eyebrow">Calculadora</p>
      <h2 style={{ fontSize: '1.5rem' }}>Qual é o meu signo solar?</h2>
      <div className="btn-row" style={{ alignItems: 'flex-end' }}>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor={`${uid}-d`}>Dia</label>
          <input
            id={`${uid}-d`}
            inputMode="numeric"
            type="number"
            min={1}
            max={31}
            value={day}
            onChange={(e) => setDay(e.target.value.slice(0, 2))}
            style={{ width: 96 }}
          />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor={`${uid}-m`}>Mês</label>
          <select id={`${uid}-m`} value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="">Escolha…</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div aria-live="polite" style={{ marginTop: 18 }}>
        {result === 'invalid' && <p className="notice notice-bad">Essa data não existe. Confira o dia e o mês.</p>}
        {result && result !== 'invalid' && (
          <div>
            <p className="verdict-code" style={{ fontSize: '2.6rem' }}>
              {result.sign.name}
            </p>
            <p className="muted">
              {result.sign.element} · {result.sign.modality} · {signDates(result.sign)}
            </p>
            {result.cusp && result.other && (
              <div className="notice notice-warn">
                <strong>Data de cúspide</strong>
                <p>
                  A troca entre {result.sign.name} e {result.other.name} muda de um ano para outro (e com o fuso horário).
                  Para ter certeza, é preciso o ano e a hora do nascimento num cálculo de efemérides.
                </p>
              </div>
            )}
            <Link href={`/ficha/signo-${result.sign.slug}`} className="btn btn-small">
              Ler a ficha de {result.sign.name}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
