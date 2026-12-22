'use client';

import { useEffect, useRef, useState } from 'react';
import { declaredOptions } from '@/lib/declared';
import { mbtiOf } from '@/lib/socionics';
import type { ModuleId } from '@/lib/types';

const INSTINCT_OPTIONS: { v: string | null; label: string }[] = [
  { v: 'sp', label: 'Autopreservação (sp)' },
  { v: 'so', label: 'Social (so)' },
  { v: 'sx', label: 'Sexual (sx)' },
  { v: null, label: 'Não sei' },
];

/** undefined = nada escolhido ainda; null = "Não sei". */
type Choice = string | null | undefined;

/**
 * Último passo dos módulos com tipo: pergunta o palpite ANTES de mostrar o resultado.
 * O resultado já está salvo; isto só acrescenta o palpite, que nunca pontua.
 */
export function DeclareStep({ moduleId, onDone }: { moduleId: ModuleId; onDone: (declared: string | null) => void }) {
  const [choice, setChoice] = useState<Choice>(undefined);
  const [instinct, setInstinct] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const ennea = moduleId === 'eneagrama';
  const options = ennea ? declaredOptions(moduleId).filter((c) => c.length === 1) : declaredOptions(moduleId);

  const label = (code: string) => {
    if (ennea) return `Tipo ${code}`;
    return moduleId === 'socionics' ? `${code} · ${mbtiOf(code)}` : code;
  };

  const submit = () => {
    if (choice === undefined || busy) return;
    setBusy(true);
    onDone(choice !== null && ennea && instinct ? instinct + choice : choice);
  };

  const radio = (checked: boolean, onClick: () => void, label: string, mono = true) => (
    <button
      key={label}
      type="button"
      role="radio"
      aria-checked={checked}
      className="opt"
      onClick={onClick}
    >
      <span className={mono ? 'mono' : undefined}>{label}</span>
    </button>
  );

  return (
    <div className="question declare-step question-body">
      <p className="eyebrow">Último passo · opcional</p>
      <h2 id="declare-title" ref={headingRef} tabIndex={-1}>
        Antes de ver: qual tipo você achava que era?
      </h2>
      <p className="muted">
        Isso não muda o seu resultado. Serve só para comparar o que você pensava com o que as suas respostas indicam.
      </p>
      {moduleId === 'socionics' && (
        <p className="muted">A segunda sigla é o equivalente no MBTI, caso você só conheça essa.</p>
      )}
      {moduleId === 'ap' && (
        <p className="muted mono" style={{ fontSize: '0.92rem' }}>
          As letras são Vontade, Lógica, Emoção e Física, da 1ª à 4ª posição.
        </p>
      )}

      <div
        className={moduleId === 'socionics' ? 'declare-grid declare-grid-pair' : 'declare-grid'}
        role="radiogroup" aria-labelledby="declare-title">
        {options.map((code) =>
          radio(choice === code, () => setChoice(code), label(code)),
        )}
        {radio(choice === null, () => setChoice(null), 'Não sei', false)}
      </div>

      {ennea && typeof choice === 'string' && (
        <>
          <p id="declare-inst" className="eyebrow" style={{ marginTop: 18 }}>
            E o instinto? (opcional)
          </p>
          <div className="declare-grid declare-grid-wide" role="radiogroup" aria-labelledby="declare-inst">
            {INSTINCT_OPTIONS.map((o) => radio(instinct === o.v, () => setInstinct(o.v), o.label, false))}
          </div>
        </>
      )}

      <div className="quiz-nav">
        <span />
        <button type="button" className="btn btn-primary" onClick={submit} disabled={choice === undefined || busy}>
          {busy ? 'Abrindo…' : 'Ver resultado'}
        </button>
      </div>
    </div>
  );
}
