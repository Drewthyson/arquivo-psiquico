'use client';

import { useEffect, useState } from 'react';
import type { StatusMap } from '@/lib/home-state';
import { getItems, MODULE_IDS } from '@/lib/modules';
import { loadProgress, loadResults } from '@/lib/storage';

/** Lê do navegador o andamento de cada teste (null até a página carregar). */
export function useModuleStatus(): StatusMap | null {
  const [status, setStatus] = useState<StatusMap | null>(null);
  useEffect(() => {
    const results = loadResults();
    const next = {} as StatusMap;
    for (const id of MODULE_IDS) {
      const prog = loadProgress(id);
      next[id] = {
        answered: prog ? Object.keys(prog.answers).length : 0,
        total: getItems(id).length,
        completedAt: results[id]?.completedAt ?? null,
      };
    }
    setStatus(next);
  }, []);
  return status;
}
