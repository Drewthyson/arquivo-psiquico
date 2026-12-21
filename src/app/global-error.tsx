'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: 32, background: '#f3eee3', color: '#1b1813' }}>
        <h1>O site encontrou um erro.</h1>
        <p>Seus resultados continuam guardados no navegador.</p>
        <button type="button" onClick={reset} style={{ padding: '10px 16px', fontSize: 16 }}>
          Tentar de novo
        </button>{' '}
        <a href="/">Ir para o início</a>
      </body>
    </html>
  );
}
