import type { ResultLabels } from '@/lib/data/labels';
import type { ApSummary, BigFiveSummary, EnneaSummary, MbtiSummary, ModuleResult, Norms } from '@/lib/types';
import { ApResult, BigFiveResult, EnneaResult, MbtiResult } from './ModuleResults';

/** Escolhe a visualização certa para cada módulo (funciona no servidor e no navegador). */
export function ModuleBody({ result, labels, norms }: { result: ModuleResult; labels: ResultLabels; norms?: Norms | null }) {
  switch (result.module) {
    case 'mbti':
      return <MbtiResult s={result.summary as MbtiSummary} labels={labels} />;
    case 'bigfive':
      return <BigFiveResult s={result.summary as BigFiveSummary} labels={labels} norms={norms} />;
    case 'eneagrama':
      return <EnneaResult s={result.summary as EnneaSummary} labels={labels} />;
    case 'ap':
      return <ApResult s={result.summary as ApSummary} labels={labels} />;
  }
}
