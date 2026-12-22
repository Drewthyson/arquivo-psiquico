import Link from 'next/link';
import { SITE } from '@/lib/site';

const LINKS = [
  { href: '/metodologia', label: 'Metodologia' },
  { href: '/fontes', label: 'Fontes' },
  { href: '/glossario', label: 'Glossário' },
  { href: '/leituras', label: 'Leituras' },
  { href: '/signo', label: 'Signo solar' },
  { href: '/privacidade', label: 'Privacidade' },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container cols">
        <div>
          <Link href="/" className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marca/simbolo.svg" width={34} height={30} alt="" />
            {SITE.brand}
          </Link>
          <p>
            {SITE.name} · {SITE.edition} · edição independente
          </p>
          <p>
            Conteúdo educativo e de autoconhecimento. <strong>Não é diagnóstico psicológico</strong> e não substitui
            avaliação profissional.
          </p>
        </div>
        <div>
          <p className="footer-links">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </p>
          <p className="muted">
            MBTI e Myers-Briggs Type Indicator são marcas da The Myers-Briggs Company. Este site não tem afiliação com
            ela e não usa o instrumento oficial.
          </p>
        </div>
      </div>
    </footer>
  );
}
