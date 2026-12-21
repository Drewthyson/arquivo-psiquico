import { getNorms } from '@/lib/server/norms';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const norms = (await getNorms().catch(() => null)) ?? { n: 0, factors: {} };
  return Response.json(norms, {
    headers: { 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  });
}
