import Link from 'next/link';
import { CostumeVisual } from '@/components/CostumeVisual';
import { formatMoney } from '@/lib/format';
import type { Costume } from '@/lib/types';

export function CostumeCard({ costume }: { costume: Costume }) {
  return (
    <Link
      href={`/disfraces/${costume.id}`}
      className="costume-card group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-panel transition hover:border-accent/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="card-media relative aspect-[4/5] overflow-hidden">
        {costume.featured && (
          <span className="card-badge absolute left-3 top-3 z-10 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2a0614]">
            Destacado
          </span>
        )}
        <div className="absolute inset-0 transition duration-500 group-hover:scale-[1.03]">
          <CostumeVisual art={costume.art} name={costume.name} image={costume.image} decorative />
        </div>
      </div>
      <div className="card-copy flex flex-1 flex-col p-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-mist">{costume.category}</p>
        <h3 className="mt-1 text-2xl">{costume.name}</h3>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-mist">Por día</p>
            <p className="text-lg">{formatMoney(costume.rentalPrice)}</p>
            {costume.salePrice > 0 && (
              <p className="mt-2 text-sm text-mist">Compra {formatMoney(costume.salePrice)}</p>
            )}
          </div>
          <span className="text-sm font-semibold text-accent">Reservar</span>
        </div>
      </div>
    </Link>
  );
}
