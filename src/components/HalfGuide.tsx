import { HALF_GUIDE } from '@/lib/data/labels-quiz';
import type { SocioHalf } from '@/lib/types';

const HALVES: readonly SocioHalf[] = ['forca', 'valor'];

/** Diferença entre as duas metades da Sociônica, sempre aberta. `active` destaca a da pergunta atual. */
export function HalfGuide({ active }: { active?: SocioHalf }) {
  return (
    <dl className="half-guide">
      {HALVES.map((half) => (
        <div key={half} aria-current={half === active ? 'true' : undefined}>
          <dt>{HALF_GUIDE[half].title}</dt>
          <dd>{HALF_GUIDE[half].text}</dd>
        </div>
      ))}
    </dl>
  );
}
