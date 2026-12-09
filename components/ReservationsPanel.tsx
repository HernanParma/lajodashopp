'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { StatusPill } from '@/components/StatusPill';
import { formatDate, formatDateTime, formatMoney, paymentDetailLabel } from '@/lib/format';
import type { Reservation } from '@/lib/types';

const filters = [
  { id: 'all', label: 'Todas' },
  { id: 'approved', label: 'Aprobadas' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'rejected', label: 'Rechazadas' },
];

function matches(reservation: Reservation, filter: string) {
  if (filter === 'approved') return reservation.paymentStatus === 'approved';
  if (filter === 'pending') return reservation.paymentStatus === 'pending' || reservation.paymentStatus === 'in_process';
  if (filter === 'rejected') return reservation.paymentStatus === 'rejected' || reservation.paymentStatus === 'cancelled' || reservation.paymentStatus === 'refunded';
  return true;
}

export function ReservationsPanel({
  reservations,
  mpConfigured,
}: {
  reservations: Reservation[];
  mpConfigured: boolean;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reservations.filter((reservation) => {
      const text = `${reservation.code} ${reservation.customerName} ${reservation.email} ${reservation.phone} ${reservation.costumeName}`.toLowerCase();
      return matches(reservation, filter) && (!q || text.includes(q));
    });
  }, [reservations, filter, query]);

  async function run(id: string, action: 'sync' | 'cancel' | 'confirm') {
    if (action === 'cancel') {
      const message = '¿Anular esta operación? Si ya estaba confirmada, la unidad vuelve a quedar libre.';
      if (!window.confirm(message)) return;
    }
    setBusy(`${action}-${id}`);
    setError('');
    const response = await fetch(
      action === 'sync'
        ? `/api/admin/reservations/${id}/sync`
        : action === 'confirm'
          ? `/api/admin/reservations/${id}/confirm`
          : `/api/admin/reservations/${id}`,
      { method: action === 'cancel' ? 'PATCH' : 'POST' },
    );
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) setError(data.error || 'No se pudo actualizar la reserva.');
    setBusy('');
    router.refresh();
  }

  return (
    <div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-full px-3 py-1.5 text-sm ${filter === item.id ? 'bg-cream text-ink' : 'border border-white/10 text-mist'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar cliente, código o disfraz" className="field sm:max-w-xs" />
      </div>
      {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
      {shown.length === 0 ? (
        <p className="mt-10 text-mist">No hay reservas para mostrar.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {shown.map((reservation) => (
            <li key={reservation.id} className="rounded-2xl border border-white/10 bg-panel p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm text-accent">{reservation.code}</p>
                  <p className="mt-1 text-lg">{reservation.customerName}</p>
                  <p className="text-sm text-mist">
                    {reservation.phone}
                    {reservation.email ? ` · ${reservation.email}` : ''}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.14em] text-mist">
                    {reservation.kind === 'sale' ? 'Venta' : 'Alquiler'}
                    {reservation.channel === 'in_person' ? ' · Presencial' : ' · Online'}
                    {reservation.paymentMethod === 'cash'
                      ? ' · Efectivo'
                      : reservation.paymentMethod === 'transfer'
                        ? ' · Transferencia'
                        : ' · Mercado Pago'}
                  </p>
                </div>
                <div className="text-right">
                  <StatusPill status={reservation.paymentStatus} createdAt={reservation.createdAt} paymentMethod={reservation.paymentMethod} />
                  <p className="mt-2 text-xs text-mist">{formatDateTime(reservation.createdAt)}</p>
                </div>
              </div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-mist">Disfraz</dt>
                  <dd>{reservation.costumeName}</dd>
                </div>
                <div>
                  <dt className="text-mist">{reservation.kind === 'sale' ? 'Operación' : 'Fechas'}</dt>
                  <dd>
                    {reservation.kind === 'sale'
                      ? 'Compra del disfraz'
                      : `${formatDate(reservation.startDate)} – ${formatDate(reservation.endDate)} · ${reservation.days} ${
                          reservation.days === 1 ? 'día' : 'días'
                        }`}
                  </dd>
                </div>
                <div>
                  <dt className="text-mist">Total</dt>
                  <dd>{formatMoney(reservation.total)}</dd>
                </div>
              </dl>
              {(reservation.paymentId || reservation.paymentDetail || reservation.notes) && (
                <div className="mt-3 space-y-1 text-sm text-mist">
                  {reservation.paymentId && <p>Pago {reservation.paymentId}</p>}
                  {reservation.paymentDetail && <p>{paymentDetailLabel(reservation.paymentDetail)}</p>}
                  {reservation.notes && <p className="whitespace-pre-wrap text-cream/80">{reservation.notes}</p>}
                </div>
              )}
              {reservation.attention && (
                <p className="mt-3 text-sm text-amber-200">
                  Hay otra reserva que se superpone en esas fechas. Conviene contactar al cliente.
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                <a href={`/disfraces/${reservation.costumeId}`} className="text-mist hover:text-cream">
                  Ver ficha
                </a>
                {reservation.paymentMethod === 'transfer' && reservation.paymentStatus === 'pending' && (
                  <button type="button" className="text-cream hover:text-accent" disabled={busy === `confirm-${reservation.id}`} onClick={() => run(reservation.id, 'confirm')}>
                    {busy === `confirm-${reservation.id}` ? 'Confirmando…' : 'Confirmar transferencia'}
                  </button>
                )}
                {mpConfigured && reservation.paymentMethod === 'mercadopago' && reservation.paymentStatus !== 'approved' && reservation.paymentStatus !== 'refunded' && (
                  <button type="button" className="text-cream hover:text-accent" disabled={busy === `sync-${reservation.id}`} onClick={() => run(reservation.id, 'sync')}>
                    {busy === `sync-${reservation.id}` ? 'Actualizando…' : 'Actualizar pago'}
                  </button>
                )}
                {(reservation.paymentStatus === 'pending' ||
                  ((reservation.paymentMethod === 'cash' || reservation.paymentMethod === 'transfer') &&
                    reservation.paymentStatus === 'approved')) && (
                  <button type="button" className="text-rose-300 hover:text-rose-200" disabled={busy === `cancel-${reservation.id}`} onClick={() => run(reservation.id, 'cancel')}>
                    {busy === `cancel-${reservation.id}`
                      ? 'Anulando…'
                      : reservation.paymentMethod === 'mercadopago'
                        ? 'Liberar cupo'
                        : 'Anular'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
