import type { Metadata } from 'next';
import { Catalog } from '@/components/Catalog';
import { listCostumes } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Catálogo',
  description: 'Disfraces inflables para alquilar por día o comprar.',
};

export default async function CatalogPage() {
  const costumes = await listCostumes();
  return (
    <main>
      <div className="page-intro mx-auto max-w-6xl px-5 pt-14">
        <h1 className="text-5xl">Catálogo</h1>
        <p className="mt-3 max-w-xl text-mist">Todos los disfraces se pueden alquilar por día o comprar, y pagar con Mercado Pago.</p>
      </div>
      <Catalog costumes={costumes} heading={false} />
    </main>
  );
}
