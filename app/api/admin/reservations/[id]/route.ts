import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { cancelReservation, getReservation } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function PATCH(_request: Request, { params }: { params: { id: string } }) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const current = await getReservation(params.id);
  if (!current) return NextResponse.json({ error: 'No existe la reserva.' }, { status: 404 });
  const manual = current.paymentMethod === 'cash' || current.paymentMethod === 'transfer';
  if ((current.paymentStatus === 'approved' || current.paymentStatus === 'refunded') && !manual) {
    return NextResponse.json({ error: 'Esa reserva ya tiene un pago acreditado.' }, { status: 409 });
  }
  const reservation = await cancelReservation(params.id);
  return NextResponse.json({ reservation });
}
