import type { Metadata, Viewport } from 'next';
import { DM_Mono, DM_Sans, Fraunces } from 'next/font/google';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { SITE, siteUrl } from '@/lib/site';
import './globals.css';

const display = Fraunces({
  subsets: ['latin'],
  weight: '700',
  variable: '--font-display-family',
  display: 'swap',
});

const body = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-body-family',
  display: 'swap',
});

const mono = DM_Mono({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-mono-family',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE.brand} · ${SITE.name}`,
    template: `%s · ${SITE.brand}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: SITE.brand,
    title: `${SITE.brand} · ${SITE.name}`,
    description: SITE.description,
  },
  twitter: { card: 'summary' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fff9ef' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1716' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
        <Header />
        <main id="conteudo">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
