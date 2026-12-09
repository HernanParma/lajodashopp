import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { deletePromo, updatePromo } from '@/lib/db';
import { readPromo } from '@/lib/promo-input';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const parsed = readPromo((await request.json().catch(() => null)) || {});
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const promo = await updatePromo(params.id, parsed.value);
  if (!promo) return NextResponse.json({ error: 'No existe la promo.' }, { status: 404 });
  return NextResponse.json({ promo });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const removed = await deletePromo(params.id);
  if (!removed) return NextResponse.json({ error: 'No existe la promo.' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
