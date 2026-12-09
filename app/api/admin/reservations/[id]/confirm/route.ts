import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { confirmTransfer } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const result = await confirmTransfer(params.id);
  if ('error' in result && result.error) return NextResponse.json({ error: result.error }, { status: 409 });
  return NextResponse.json({ reservation: result.reservation });
}
