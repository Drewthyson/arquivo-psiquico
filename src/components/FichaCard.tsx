import Link from 'next/link';
import { systemTone } from '@/lib/tone';
import { BASIS_INFO, seloText, SYSTEM_BY_ID, type CardData } from '@/lib/data/systems';

export function BasisTag({ basis }: { basis: CardData['basis'] }) {
  return (
    <span className={`tag basis-${basis}`} title={BASIS_INFO[basis].description}>
      {seloText(basis)}
    </span>
  );
}

export function FichaCard({ card }: { card: CardData }) {
  return (
    <Link href={`/ficha/${card.slug}`} className={`ficha-card tone-${systemTone(card.system)}`}>
      <span className="code">{card.code}</span>
      <span className="title">{card.title}</span>
      <span className="tagline">{card.tagline}</span>
      <p className="summary">{card.summary}</p>
      <span className="meta">
        <span className="tag">{SYSTEM_BY_ID[card.system].name}</span>
        <BasisTag basis={card.basis} />
      </span>
    </Link>
  );
}
