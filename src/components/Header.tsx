import Link from 'next/link';
import { SITE } from '@/lib/site';
import { NavLinks } from './NavLinks';

export function Header() {
  return (
    <header className="site-header">
      <div className="container topbar">
        <Link href="/" className="brand" aria-label={`${SITE.brand} — página inicial`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/simbolo.svg" width={50} height={44} alt="" />
          {SITE.brand}
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}
