import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CostumeVisual } from '@/components/CostumeVisual';
import { ReservationForm } from '@/components/ReservationForm';
import { mpConfigured } from '@/lib/config';
import { todayAR } from '@/lib/dates';
import { getCostume, getSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const costume = await getCostume(params.id);
  if (!costume) return { title: 'Disfraz' };
  return { title: costume.name, description: costume.description };
}

export default async function CostumePage({ params }: { params: { id: string } }) {
  const [costume, settings] = await Promise.all([getCostume(params.id), getSettings()]);
  if (!costume || !costume.active) notFound();

  const details = costume.details.length > 0 && (
    <ul className="mt-6 space-y-2 text-sm">
      {costume.details.map((detail) => (
        <li key={detail} className="flex gap-2">
          <span className="text-accent">–</span>
          <span>{detail}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <main className="detail-page mx-auto max-w-6xl px-5 py-10">
      <Link href="/catalogo" className="text-sm text-mist hover:text-cream">
        ← Catálogo
      </Link>
      <div className="detail-grid mt-4 grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-accent">{costume.category}</p>
          <h1 className="mt-2 text-4xl md:text-5xl">{costume.name}</h1>
          <div className="detail-photo relative mt-5 aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[4/5]">
            <div className="absolute inset-0">
              <CostumeVisual art={costume.art} name={costume.name} image={costume.image} />
            </div>
          </div>
          <p className="mt-5 hidden max-w-xl leading-relaxed text-mist lg:block">{costume.description}</p>
          <div className="hidden lg:block">{details}</div>
        </div>
        <ReservationForm
          costume={costume}
          today={todayAR()}
          mpConfigured={mpConfigured()}
          transferAlias={settings.transferAlias}
          transferDiscount={settings.transferDiscount}
        />
      </div>
      <div className="mt-8 lg:hidden">
        <p className="max-w-xl leading-relaxed text-mist">{costume.description}</p>
        {details}
      </div>
    </main>
  );
}
