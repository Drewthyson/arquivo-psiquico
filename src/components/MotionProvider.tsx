'use client';

import { LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

const basic = () => import('./motion-basic').then((m) => m.default);
const layout = () => import('./motion-layout').then((m) => m.default);

/**
 * Carrega o Motion só nas telas que o usam. `layout` inclui a reorganização de listas, que pesa mais.
 * As animações usam apenas transformações: com movimento reduzido elas somem por completo.
 */
export function MotionProvider({ children, withLayout = false }: { children: ReactNode; withLayout?: boolean }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={withLayout ? layout : basic} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
