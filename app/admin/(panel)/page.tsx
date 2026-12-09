import Link from 'next/link';
import { StatusPill } from '@/components/StatusPill';
import { stats } from '@/lib/db';
import { formatDate, formatMoney } from '@/lib/format';

export const dynamic = 'force-dynamic';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-panel p-4">
      <p className="text-xs uppercase tracking-[0.14em] text-mist">{label}</p>
      <p className="mt-2 text-3xl">{value}</p>
    </div>
  );
}

export default async function AdminHome() {
  const data = await stats();

  return (
    <main>
      <h1 className="text-4xl">Resumen</h1>
      <p className="mt-2 text-sm text-mist">Alquileres, ventas y cobros, online o en efectivo.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Pagos aprobados" value={String(data.approvedCount)} />
        <Stat label="Pendientes" value={String(data.pendingCount)} />
        <Stat label="Recaudado" value={formatMoney(data.revenue)} />
        <Stat label="Disfraces activos" value={String(data.costumes)} />
      </div>
      <div className="mt-10 flex items-end justify-between">
        <h2 className="text-2xl">Últimas reservas</h2>
        <div className="flex gap-4 text-sm">
          <Link href="/admin/reservas#presencial" className="text-mist hover:text-cream">
            Cargar efectivo
          </Link>
          <Link href="/admin/reservas" className="text-mist hover:text-cream">
            Ver todas
          </Link>
        </div>
      </div>
      {data.recent.length === 0 ? (
        <p className="mt-6 text-sm text-mist">Todavía no hay reservas.</p>
      ) : (
        <ul className="mt-4 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10">
          {data.recent.map((reservation) => (
            <li key={reservation.id} className="flex flex-wrap items-center justify-between gap-3 bg-panel px-4 py-3 text-sm">
              <div>
                <p className="font-mono text-accent">{reservation.code}</p>
                <p>
                  {reservation.customerName} · {reservation.costumeName}
                </p>
                <p className="text-mist">
                  {reservation.kind === 'sale'
                    ? 'Compra'
                    : `${formatDate(reservation.startDate)} – ${formatDate(reservation.endDate)}`}
                  {reservation.paymentMethod === 'cash' ? ' · Efectivo' : reservation.paymentMethod === 'transfer' ? ' · Transferencia' : ''}
                </p>
              </div>
              <div className="text-right">
                <StatusPill status={reservation.paymentStatus} createdAt={reservation.createdAt} paymentMethod={reservation.paymentMethod} />
                <p className="mt-2">{formatMoney(reservation.total)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
