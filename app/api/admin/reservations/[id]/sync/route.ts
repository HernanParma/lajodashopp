import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { syncReservation } from '@/lib/sync';

export const dynamic = 'force-dynamic';

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const reservation = await syncReservation(params.id);
  if (!reservation) return NextResponse.json({ error: 'No existe la reserva.' }, { status: 404 });
  return NextResponse.json({ reservation });
}
