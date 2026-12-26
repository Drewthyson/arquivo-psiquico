import Link from 'next/link';
import type { ModuleId } from '@/lib/types';
import { gapText, hasReviewDate, reviewOf } from '@/lib/validade';

const NO_DATE: Partial<Record<ModuleId, string>> = {
  eneagrama: 'Sem prazo: no Eneagrama, o tipo não muda com o tempo.',
  socionics: 'Sem prazo: na Sociônica, o tipo não muda com o tempo.',
  ap: 'Sem prazo: não achamos texto de Psicosofia que fale em um.',
};

const Why = () => <Link href="/metodologia#validade">De onde vêm as datas</Link>;

/** Quando vale refazer o teste. É só sugestão: o resultado continua valendo depois da data. */
export function ReviewNote({ id, completedAt, now }: { id: ModuleId; completedAt: string; now: Date }) {
  if (!hasReviewDate(id)) {
    return <p className="axis-note no-print">{NO_DATE[id]} Refaça se ficar em dúvida.</p>;
  }
  const r = reviewOf(completedAt, now);
  if (!r) return null;
  const day = (d: Date) => d.toLocaleDateString('pt-BR');

  if (r.due) {
    return (
      <div className="notice notice-info no-print">
        <strong>Este resultado tem {gapText(new Date(completedAt), now)}. Quer refazer?</strong>
        <p>
          Os traços do Big Five mudam aos poucos. Ao refazer, este resultado fica guardado, e você vê o que mudou. Se não
          quiser, ele continua valendo. <Why />
        </p>
        <p>
          <Link href={`/teste/${id}`} className="btn btn-small">
            Refazer o Big Five
          </Link>
        </p>
      </div>
    );
  }
  return (
    <p className="axis-note no-print">
      <strong>Vale refazer a partir de {day(r.from)}.</strong>{' '}
      {r.youngDue
        ? 'Se você tem menos de 25 anos, já vale agora.'
        : `Se você tem menos de 25 anos, a partir de ${day(r.youngFrom)}.`}{' '}
      Se fez terapia ou passou por uma grande mudança na vida, pode ser antes. <Why />
    </p>
  );
}
