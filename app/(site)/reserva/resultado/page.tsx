import type { Metadata } from 'next';
import Link from 'next/link';
import { SimulateButton } from '@/components/SimulateButton';
import { StatusPill } from '@/components/StatusPill';
import { mpConfigured, whatsappLink } from '@/lib/config';
import { formatDate, formatMoney } from '@/lib/format';
import { getSettings } from '@/lib/db';
import { syncReservation } from '@/lib/sync';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Reserva',
  robots: { index: false, follow: false },
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] || '' : value || '';
}

const copy: Record<string, { title: string; text: string }> = {
  approved: {
    title: 'Pago confirmado',
    text: 'La reserva quedó registrada. Guardá el código para el retiro.',
  },
  pending: {
    title: 'Pago pendiente',
    text: 'Mercado Pago todavía no acreditó el pago. El cupo se mantiene 30 minutos.',
  },
  in_process: {
    title: 'Pago en proceso',
    text: 'El pago está en revisión. Apenas se acredite, la reserva queda confirmada.',
  },
  rejected: {
    title: 'El pago no se completó',
    text: 'La reserva no quedó confirmada. Podés volver al disfraz e intentar de nuevo.',
  },
  cancelled: {
    title: 'Reserva cancelada',
    text: 'Esas fechas volvieron a quedar libres.',
  },
  refunded: {
    title: 'Pago reembolsado',
    text: 'El cobro fue devuelto. Si necesitás las fechas, hacé una reserva nueva.',
  },
};

export default async function ResultPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const paymentId = first(searchParams.payment_id) || first(searchParams.collection_id);
  const external = first(searchParams.external_reference);
  const demo = first(searchParams.demo) === '1';
  const reservation = external ? await syncReservation(external, paymentId || undefined) : null;
  const settings = reservation?.paymentMethod === 'transfer' ? await getSettings() : null;

  if (!reservation) {
    return (
      <main className="mx-auto max-w-xl px-5 py-20">
        <h1 className="text-4xl">No encontramos la reserva</h1>
        <p className="mt-3 text-mist">El enlace no tiene una reserva asociada.</p>
        <Link href="/catalogo" className="btn mt-8">
          Volver al catálogo
        </Link>
      </main>
    );
  }

  const sale = reservation.kind === 'sale';
  const transfer = reservation.paymentMethod === 'transfer';
  const message = transfer && reservation.paymentStatus === 'pending'
    ? {
        title: 'Reservado, falta la transferencia',
        text: 'El cupo queda tomado 24 horas. Cuando veamos la transferencia, confirmamos la reserva.',
      }
    : copy[reservation.paymentStatus] || copy.pending;
  const whatsapp = whatsappLink(
    transfer
      ? `Hola, soy ${reservation.customerName}. Reservó ${reservation.code} de ${reservation.costumeName} y voy a pagar por transferencia.`
      : sale
        ? `Hola, soy ${reservation.customerName}. Tengo la compra ${reservation.code} de ${reservation.costumeName}.`
        : `Hola, soy ${reservation.customerName}. Tengo la reserva ${reservation.code} de ${reservation.costumeName} del ${formatDate(reservation.startDate)} al ${formatDate(reservation.endDate)}.`,
  );

  return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <StatusPill status={reservation.paymentStatus} createdAt={reservation.createdAt} paymentMethod={reservation.paymentMethod} />
      <h1 className="mt-4 text-4xl md:text-5xl">{message.title}</h1>
      <p className="mt-3 text-mist">
        {sale && reservation.paymentStatus === 'approved'
          ? 'La compra quedó registrada. Guardá el código para el retiro.'
          : message.text}
      </p>
      <div className="mt-8 rounded-3xl border border-white/10 bg-panel p-5">
        <p className="font-mono text-sm text-accent">{reservation.code}</p>
        <h2 className="mt-2 text-3xl">{reservation.costumeName}</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-mist">{sale ? 'Operación' : 'Fechas'}</dt>
            <dd>{sale ? 'Compra' : `${formatDate(reservation.startDate)} – ${formatDate(reservation.endDate)}`}</dd>
          </div>
          {!sale && (
            <div className="flex justify-between gap-4">
              <dt className="text-mist">Días</dt>
              <dd>{reservation.days}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-mist">Total</dt>
            <dd>{formatMoney(reservation.total)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mist">A nombre de</dt>
            <dd>{reservation.customerName}</dd>
          </div>
        </dl>
      </div>
      {transfer && reservation.paymentStatus === 'pending' && (settings?.transferAlias || reservation.paymentDetail.split(':').slice(2).join(':')) && (
        <div className="mt-6 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-sm">
          <p>Transferí {formatMoney(reservation.total)} a este alias y poné el código {reservation.code} en el motivo.</p>
          <p className="mt-3 font-mono text-2xl text-accent">{settings?.transferAlias || reservation.paymentDetail.split(':').slice(2).join(':')}</p>
        </div>
      )}
      {demo && !mpConfigured() && reservation.paymentStatus === 'pending' && reservation.paymentMethod !== 'transfer' && (
        <div className="mt-6 rounded-2xl border border-white/10 p-4 text-sm text-mist">
          Mercado Pago no está conectado. Podés simular un pago aprobado para ver cómo queda la confirmación en el panel.
          <SimulateButton id={reservation.id} />
        </div>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noreferrer" className="btn">
            Coordinar por WhatsApp
          </a>
        )}
        <Link href={`/disfraces/${reservation.costumeId}`} className="btn-ghost">
          Volver al disfraz
        </Link>
      </div>
    </main>
  );
}
