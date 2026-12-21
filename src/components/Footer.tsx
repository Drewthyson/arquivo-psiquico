import Link from 'next/link';
import { SITE } from '@/lib/site';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container cols">
        <div>
          <p>
            <strong>{SITE.name}</strong> · {SITE.edition} · edição independente
          </p>
          <p>
            Conteúdo educativo e de autoconhecimento. <strong>Não é diagnóstico psicológico</strong> e não substitui
            avaliação profissional.
          </p>
        </div>
        <div>
          <p>
            <Link href="/metodologia">Metodologia</Link>
            <Link href="/fontes">Fontes</Link>
            <Link href="/glossario">Glossário</Link>
            <Link href="/privacidade">Privacidade</Link>
            <Link href="/signo">Signo solar</Link>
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
