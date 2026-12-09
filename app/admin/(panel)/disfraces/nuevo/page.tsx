import Link from 'next/link';
import { CostumeForm } from '@/components/CostumeForm';

export const dynamic = 'force-dynamic';

export default function NewCostumePage() {
  return (
    <main>
      <Link href="/admin/disfraces" className="text-sm text-mist hover:text-cream">
        ← Disfraces
      </Link>
      <h1 className="mt-3 text-4xl">Nuevo disfraz</h1>
      <CostumeForm
        initial={{
          name: '',
          category: 'Animales',
          description: '',
          rentalPrice: 30000,
          salePrice: 0,
          units: 1,
          detailsText: 'Disfraz inflable\nTalle adulto único\nIncluye ventilador',
          featured: false,
          active: true,
          art: 'generic',
          image: '',
        }}
      />
    </main>
  );
}
