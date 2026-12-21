import type { Metadata } from 'next';
import { Revisao } from '@/components/Revisao';

export const metadata: Metadata = {
  title: 'Revisar respostas',
  description: 'Revise as respostas que mais pesaram em uma parte do seu resultado.',
  robots: { index: false },
};

export default async function RevisarPage({
  params,
  searchParams,
}: {
  params: Promise<{ modulo: string }>;
  searchParams: Promise<{ parte?: string | string[] }>;
}) {
  const { modulo } = await params;
  const { parte } = await searchParams;
  return (
    <div className="container narrow">
      <Revisao modulo={modulo} parte={typeof parte === 'string' ? parte : undefined} />
    </div>
  );
}
