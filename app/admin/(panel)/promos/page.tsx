import { PromoEditor } from '@/components/PromoEditor';
import { UsageVideoAdmin } from '@/components/UsageVideoAdmin';
import { usageVideoSrc } from '@/components/UsageVideo';
import { listPromos } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function PromosPage() {
  const promos = await listPromos();
  return (
    <main>
      <h1 className="text-4xl">Promos</h1>
      <p className="mt-2 max-w-xl text-sm text-mist">
        Si un alquiler incluye el tramo completo, esos días se cobran como indica la promo. El resto de los días se cobra aparte.
      </p>
      <PromoEditor promos={promos} />
      <UsageVideoAdmin current={usageVideoSrc()} />
    </main>
  );
}
