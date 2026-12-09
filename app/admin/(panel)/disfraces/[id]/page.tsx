import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CostumeForm } from '@/components/CostumeForm';
import { DeleteCostumeButton } from '@/components/DeleteCostumeButton';
import { getCostume } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function EditCostumePage({ params }: { params: { id: string } }) {
  const costume = await getCostume(params.id);
  if (!costume) notFound();

  return (
    <main>
      <Link href="/admin/disfraces" className="text-sm text-mist hover:text-cream">
        ← Disfraces
      </Link>
      <h1 className="mt-3 text-4xl">{costume.name}</h1>
      <CostumeForm
        initial={{
          id: costume.id,
          name: costume.name,
          category: costume.category,
          description: costume.description,
          rentalPrice: costume.rentalPrice,
          salePrice: costume.salePrice,
          units: costume.units,
          detailsText: costume.details.join('\n'),
          featured: costume.featured,
          active: costume.active,
          art: costume.art,
          image: costume.image,
        }}
      />
      <div className="mt-8 border-t border-white/10 pt-6">
        <DeleteCostumeButton id={costume.id} name={costume.name} />
      </div>
    </main>
  );
}
