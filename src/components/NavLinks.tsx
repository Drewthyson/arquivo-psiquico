'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/#acervo', label: 'Acervo', match: (p: string) => p === '/' || p.startsWith('/ficha') },
  { href: '/teste', label: 'Diagnóstico', match: (p: string) => p.startsWith('/teste') },
  { href: '/resultado', label: 'Meu dossiê', match: (p: string) => p.startsWith('/resultado') || p.startsWith('/r/') },
  { href: '/metodologia', label: 'Metodologia', match: (p: string) => p.startsWith('/metodologia') },
  { href: '/glossario', label: 'Glossário', match: (p: string) => p.startsWith('/glossario') },
  { href: '/fontes', label: 'Fontes', match: (p: string) => p.startsWith('/fontes') },
];

export function NavLinks() {
  const pathname = usePathname() ?? '/';
  return (
    <nav className="nav" aria-label="Navegação principal">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} aria-current={l.match(pathname) ? 'page' : undefined}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
