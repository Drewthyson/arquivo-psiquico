'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** O acervo morava em /#acervo. O servidor não vê o que vem depois do #, então o desvio é feito aqui. */
export function OldAcervoLink() {
  const router = useRouter();
  useEffect(() => {
    if (window.location.hash === '#acervo') router.replace('/acervo');
  }, [router]);
  return null;
}
