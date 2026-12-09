import Link from 'next/link';
import { CostumeVisual } from '@/components/CostumeVisual';
import { DeleteCostumeButton } from '@/components/DeleteCostumeButton';
import { listCostumes } from '@/lib/db';
import { formatMoney } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function CostumesPage() {
  const costumes = await listCostumes(true);
  return (
    <main>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Disfraces</h1>
          <p className="mt-2 text-sm text-mist">Agregá, editá o quitá modelos del catálogo.</p>
        </div>
        <Link href="/admin/disfraces/nuevo" className="btn">
          Nuevo disfraz
        </Link>
      </div>
      <ul className="mt-8 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10">
        {costumes.map((costume) => (
          <li key={costume.id} className="flex flex-wrap items-center gap-4 bg-panel p-3">
            <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg">
              <div className="absolute inset-0">
                <CostumeVisual art={costume.art} name={costume.name} image={costume.image} decorative />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate">{costume.name}</p>
              <p className="text-sm text-mist">
                {costume.category} · Alquiler {formatMoney(costume.rentalPrice)}
                {costume.salePrice > 0 ? ` · Venta ${formatMoney(costume.salePrice)}` : ''} · {costume.units}{' '}
                {costume.units === 1 ? 'unidad' : 'unidades'}
              </p>
            </div>
            {!costume.active && <span className="text-xs uppercase tracking-wider text-mist">Oculto</span>}
            <Link href={`/admin/disfraces/${costume.id}`} className="text-sm text-cream hover:text-accent">
              Editar
            </Link>
            <DeleteCostumeButton id={costume.id} name={costume.name} />
          </li>
        ))}
      </ul>
    </main>
  );
}
