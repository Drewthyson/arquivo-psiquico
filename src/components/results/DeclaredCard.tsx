import { chanceText, declaredComparison } from '@/lib/declared';
import type { StoredResult } from '@/lib/types';

/**
 * Compara o palpite declarado antes do teste com o resultado.
 * Só aparece no dossiê da própria pessoa — nunca na página pública do link.
 */
export function DeclaredCard({ result }: { result: StoredResult }) {
  const c = declaredComparison(result);
  if (!c) return null;
  // No Eneagrama a chance é só do tipo; o instinto tem linha própria.
  const typeLabel = c.module === 'eneagrama' ? `Tipo ${c.code.slice(-1)}` : c.label;

  return (
    <div className="notice notice-info declared-card">
      <strong>Seu palpite antes do resultado</strong>
      {c.agrees ? (
        <p>
          Você chegou achando <b>{c.label}</b>, e suas respostas concordam{c.instinct ? ` no ${typeLabel}` : ''} (
          {chanceText(c.p)}).
        </p>
      ) : (
        <p>
          Você chegou achando que era <b>{c.label}</b>. Pelas suas respostas, {typeLabel} tem{' '}
          <b>{chanceText(c.p)}</b> de chance.
        </p>
      )}
      {c.instinct && (
        <p className="mono" style={{ fontSize: '0.85rem' }}>
          Instinto {c.instinct.inst}: {chanceText(c.instinct.p)}
        </p>
      )}
      {c.against.length > 0 && (
        <>
          <p>As respostas que mais pesaram contra {typeLabel}:</p>
          <ul>
            {c.against.map((a) => (
              <li key={a.id}>
                “{a.text}” — você: {a.answer}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="muted" style={{ fontSize: '0.8rem' }}>
        O palpite não muda o resultado e só aparece aqui no seu dossiê, não no link de compartilhamento.
      </p>
    </div>
  );
}
