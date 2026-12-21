import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Quiz } from '@/components/Quiz';
import { isModuleId, MODULE_IDS, MODULES } from '@/lib/modules';

export const dynamicParams = false;

export function generateStaticParams() {
  return MODULE_IDS.map((modulo) => ({ modulo }));
}

export async function generateMetadata({ params }: { params: Promise<{ modulo: string }> }): Promise<Metadata> {
  const { modulo } = await params;
  if (!isModuleId(modulo)) return { title: 'Módulo não encontrado' };
  return { title: `Teste: ${MODULES[modulo].title}`, description: MODULES[modulo].blurb };
}

export default async function ModulePage({ params }: { params: Promise<{ modulo: string }> }) {
  const { modulo } = await params;
  if (!isModuleId(modulo)) notFound();
  return (
    <div className="container narrow">
      <Quiz moduleId={modulo} />
    </div>
  );
}
