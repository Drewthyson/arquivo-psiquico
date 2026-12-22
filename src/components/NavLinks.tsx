'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './art';

const LINKS = [
  { href: '/', label: 'Início', match: (p: string) => p === '/' },
  { href: '/teste', label: 'Testes', match: (p: string) => p.startsWith('/teste') },
  { href: '/acervo', label: 'Acervo', match: (p: string) => p.startsWith('/acervo') || p.startsWith('/ficha') },
  { href: '/metodologia', label: 'Metodologia', match: (p: string) => p.startsWith('/metodologia') },
];

const isDossie = (p: string) => ['/resultado', '/r/', '/revisar', '/exemplo'].some((x) => p.startsWith(x));

export function NavLinks() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <div className="site-nav" ref={root}>
      <nav className="nav" id="menu-principal" data-open={open} aria-label="Navegação principal">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={l.match(pathname) ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <Link
        href="/resultado"
        className="btn btn-small dossie-link"
        aria-current={isDossie(pathname) ? 'page' : undefined}
      >
        <Icon name="folder" />
        Meu dossiê
      </Link>
      <button
        type="button"
        ref={button}
        className="menu-button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="menu-principal"
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name={open ? 'close' : 'menu'} />
      </button>
    </div>
  );
}
