import { NextResponse } from 'next/server';
import { mpConfigured } from '@/lib/config';
import { applyPayment, getReservation } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (mpConfigured()) {
    return NextResponse.json({ error: 'Mercado Pago está activo. El pago simulado está deshabilitado.' }, { status: 403 });
  }
  const body = (await request.json().catch(() => null)) as { reservationId?: string } | null;
  const id = String(body?.reservationId || '');
  if (!id || id.length > 80) return NextResponse.json({ error: 'Reserva inválida.' }, { status: 400 });

  const reservation = await getReservation(id);
  if (!reservation) return NextResponse.json({ error: 'No encontramos la reserva.' }, { status: 404 });
  if (reservation.paymentStatus === 'approved') return NextResponse.json({ reservation });

  const updated = await applyPayment(id, {
    id: 'simulado',
    status: 'approved',
    status_detail: 'accredited',
    external_reference: id,
    transaction_amount: reservation.total,
  });
  return NextResponse.json({ reservation: updated });
}
