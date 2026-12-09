import { Catalog } from '@/components/Catalog';
import { Hero } from '@/components/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { UsageVideo } from '@/components/UsageVideo';
import { listCostumes, listPromos } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [costumes, promos] = await Promise.all([listCostumes(), listPromos()]);
  return (
    <main>
      <Hero />
      <HowItWorks promos={promos} />
      <UsageVideo />
      <Catalog costumes={costumes} />
    </main>
  );
}
