import type { ReactNode } from 'react';
import { systemTone } from '@/lib/tone';
import type { ModuleId } from '@/lib/types';

// Desenhos vetoriais do kit Gato Soquete. O traço dos símbolos é sempre escuro, nos dois modos de cor.

const ICONS = {
  paw: (
    <>
      <g stroke="none" fill="currentColor" transform="rotate(-14 12 12)">
        <ellipse cx="4" cy="10" rx="2.4" ry="3.5" transform="rotate(-22 4 10)" />
        <ellipse cx="9.2" cy="5.5" rx="2.35" ry="3.5" />
        <ellipse cx="15.3" cy="5.9" rx="2.35" ry="3.5" transform="rotate(11 15 6)" />
        <ellipse cx="20.3" cy="10.4" rx="2.35" ry="3.4" transform="rotate(22 20 10)" />
        <path d="M5 16c1.8-2.6 4.4-5.6 7-5.6s5.5 3.2 7 5.6c2.6 4.1-1.5 6.7-4.4 5.7a8 8 0 0 0-5.2 0C6 23 2.5 20 5 16Z" />
      </g>
    </>
  ),
  card: (
    <>
      <rect width="20" height="15.5" x="2" y="4.5" rx="2.5" />
      <circle cx="8.2" cy="11" r="2" />
      <path d="M5 16q3-5 6.4 0M14 10h5m-5 4h3" />
    </>
  ),
  check: (
    <>
      <path strokeWidth="2.6" d="m4 12 5 5L20 6" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M6 18 18 6" />
    </>
  ),
  download: (
    <>
      <path d="M12 2v13M7 10l5 5 5-5M3 16v4h18v-4" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="12" rx="2" />
      <path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2" />
    </>
  ),
  time: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  book: (
    <>
      <path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14" />
    </>
  ),
  search: (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="M15 15l6 6" />
    </>
  ),
  folder: (
    <>
      <path d="M3 5a1 1 0 0 1 1-1h6l2.5 3H20a1 1 0 0 1 1 1v3H6L3 19z" />
      <path d="m3 19 3-8h17l-3 8a1 1 0 0 1-1 1H4z" />
    </>
  ),
  menu: (
    <>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </>
  ),
  arrow: (
    <>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </>
  ),
  shuffle: (
    <>
      <path d="M2 7h4c5 0 7 10 12 10h3M2 17h4c2 0 3.5-1.6 4.8-3.7M13.5 9.400C14.700 8 16 7 18 7h3M18.5 4 21.5 7l-3 3M18.5 14l3 3-3 3" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const BADGES: Record<ModuleId, ReactNode> = {
  bigfive: (
    <>
      <path d="M39 16C49-6 75 6 69 29c24-1 29 29 4 34 9 21-16 34-29 15C26 96 5 75 18 57-4 47 5 18 29 26Q31 14 39 16Z" />
      <ellipse fill="#fff9ef" cx="47" cy="48" rx="22" ry="21" />
      <g fill="#201c1b">
        <ellipse cx="41" cy="44" rx="1.7" ry="4" />
        <ellipse cx="54" cy="44" rx="1.7" ry="4" />
      </g>
      <path fill="none" d="M37 53q11 14 21 0" />
    </>
  ),
  socionics: (
    <>
      <path d="M37 78Q47 61 41 49C30 25 47 10 61 11Q84 12 85 37L85 78Z" />
      <path fill="#fff9ef" d="M54 18q-7 5-7 17L38 49l9 1q-2 18 15 12l5 16H26L17 47Z" />
      <path d="M15 79C24 61 6 51 10 33Q14 8 38 9C58 9 59 29 58 35L68 49l-10 1Q60 67 40 63l1 16Z" />
      <path fill="none" d="M37 53q7 6 15 1m-9-26 7 2M63 29l6-2" />
      <ellipse cx="48" cy="37" rx="1.4" ry="3" fill="#201c1b" />
      <ellipse cx="68" cy="37" rx="1.4" ry="3" fill="#201c1b" />
    </>
  ),
  eneagrama: (
    <>
      <path d="M48 3 58 26 78 13 70 36 94 40 73 53 87 74 61 68 63 93 46 75 29 91 31 66 6 72 22 51 2 37 27 34 20 11 40 25Z" />
      <path fill="#fffefa" d="M19 47Q46 14 77 47 46 79 19 47Z" />
      <circle cx="48" cy="47" r="13" fill="#201c1b" />
      <circle cx="52" cy="42" r="4" stroke="none" fill="#fffefa" />
    </>
  ),
  ap: (
    <>
      <path d="m6 60 41-20 43 20v8L49 90 6 68Z" />
      <path fill="none" d="m7 60 42 21 40-21M49 81v9" />
      <path d="m6 42 41-21 43 21v8L49 71 6 50Z" />
      <path fill="none" d="m7 42 42 21 40-21M49 63v8" />
      <path d="M6 24 47 4 90 24v8L49 53 6 32Z" />
      <path fill="none" d="m7 24 42 21 40-21M49 45v8" />
      <path stroke="none" fill="#201c1b" d="M47 11Q50 21 70 24 49 26 47 37 44 26 24 24 44 21 47 11" />
    </>
  ),
};

/** Símbolo de cada teste, na cor do sistema. */
export function ModuleBadge({ id }: { id: ModuleId }) {
  return (
    <svg
      className={`badge badge-${id} tone-${systemTone(id)}`}
      viewBox="0 0 96 96"
      aria-hidden="true"
      fill="var(--tone)"
      stroke="#201c1b"
      strokeWidth="3.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {BADGES[id]}
    </svg>
  );
}

/** Estrelas e riscos de quadrinhos em volta do gato. */
export function HeroMarks() {
  return (
    <svg className="hero-marks" viewBox="0 0 540 490" fill="currentColor" aria-hidden="true">
      <path d="M101 25Q105 65 139 68 105 72 101 111 97 73 63 68 97 65 101 25Z" />
      <path d="M53 99Q54 117 70 119 54 122 53 140 51 122 36 119 51 117 53 99ZM476 373Q479 402 506 405 479 408 476 437 473 408 446 405 473 402 476 373Z" />
      <path d="M426 97 454 42 464 49Z M441 111 492 78 497 89ZM447 127 503 120 501 131Z" />
      <path d="M53 285 6 280 7 271ZM60 266l-46-24 5-8ZM76 249l-36-38 9-6Z" />
    </svg>
  );
}

/** Pincelada laranja sob uma palavra do título. */
export function Underline() {
  return (
    <svg className="underline" viewBox="0 0 418 24" preserveAspectRatio="none" aria-hidden="true">
      <path fill="var(--orange)" d="M3 19C105-4 304-3 406 9Q415 10 416 16Q195 5 3 24C-1 24-1 21 3 19Z" />
      <path fill="var(--orange)" d="M165 20Q270 5 389 13L395 20Q300 12 165 23Z" />
    </svg>
  );
}
