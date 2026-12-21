'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container narrow" style={{ padding: '56px 16px' }}>
      <span className="stamp">Falha de impressão</span>
      <h1 style={{ marginTop: 24 }}>Algo deu errado nesta página.</h1>
      <p>
        Suas respostas e resultados continuam guardados no navegador. Tente de novo; se o problema continuar, volte para
        o início.
      </p>
      {error.digest && <p className="mono muted">Código: {error.digest}</p>}
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={reset}>
          Tentar de novo
        </button>
        <Link href="/" className="btn">
          Ir para o início
        </Link>
      </div>
    </div>
  );
}
