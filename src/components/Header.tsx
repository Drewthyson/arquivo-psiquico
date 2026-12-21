import Link from 'next/link';
import { SITE } from '@/lib/site';
import { NavLinks } from './NavLinks';

export function Header() {
  return (
    <header className="site-header">
      <div className="container topbar">
        <Link href="/" className="brand" aria-label={`${SITE.name} — página inicial`}>
          <span className="brand-mark" aria-hidden="true">
            PSQ
          </span>
          {SITE.name}
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}
