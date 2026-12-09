import { NextResponse } from 'next/server';
import { validateCustomer } from '@/lib/booking';
import { mpConfigured } from '@/lib/config';
import { attachPreference, createReservation, failReservation } from '@/lib/db';
import { createPreference } from '@/lib/mercadopago';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    costumeId?: string;
    startDate?: string;
    endDate?: string;
    customerName?: string;
    email?: string;
    phone?: string;
    notes?: string;
    kind?: string;
    paymentMethod?: string;
  } | null;

  if (!body) return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 });

  const customer = validateCustomer({
    customerName: String(body.customerName || ''),
    email: String(body.email || ''),
    phone: String(body.phone || ''),
    notes: String(body.notes || ''),
  });
  if ('error' in customer) return NextResponse.json({ error: customer.error }, { status: 400 });

  const paymentMethod = body.paymentMethod === 'transfer' ? 'transfer' : 'mercadopago';
  const created = await createReservation({
    costumeId: String(body.costumeId || ''),
    startDate: String(body.startDate || ''),
    endDate: String(body.endDate || ''),
    kind: body.kind === 'sale' ? 'sale' : 'rental',
    paymentMethod,
    ...customer,
  });
  if ('error' in created) return NextResponse.json({ error: created.error }, { status: 409 });

  const { reservation } = created;
  if (paymentMethod === 'transfer') {
    return NextResponse.json({ reservationId: reservation.id, code: reservation.code, transfer: true });
  }
  if (!mpConfigured()) {
    return NextResponse.json({ reservationId: reservation.id, code: reservation.code, demo: true });
  }

  try {
    const preference = await createPreference(reservation);
    await attachPreference(reservation.id, preference.id);
    return NextResponse.json({
      reservationId: reservation.id,
      code: reservation.code,
      initPoint: preference.initPoint,
    });
  } catch (error) {
    console.error('No se pudo crear la preferencia de Mercado Pago.', error);
    await failReservation(reservation.id, 'No se pudo iniciar el pago');
    return NextResponse.json(
      { error: 'No pudimos conectar con Mercado Pago. Intentá de nuevo en un momento.' },
      { status: 502 },
    );
  }
}
