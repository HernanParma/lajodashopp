import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { updateSettings } from '@/lib/db';
import { cleanAlias } from '@/lib/transfer';

export const dynamic = 'force-dynamic';

export async function PUT(request: Request) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { transferAlias?: string; transferDiscount?: number } | null;
  if (!body) return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 });
  const transferAlias = cleanAlias(String(body.transferAlias || ''));
  const transferDiscount = Math.round(Number(body.transferDiscount));
  if (transferAlias && !/^[a-z0-9.]{3,30}$/.test(transferAlias)) {
    return NextResponse.json({ error: 'El alias lleva entre 3 y 30 letras, números o puntos.' }, { status: 400 });
  }
  if (!Number.isFinite(transferDiscount) || transferDiscount < 0 || transferDiscount > 90) {
    return NextResponse.json({ error: 'El descuento va de 0 a 90 por ciento.' }, { status: 400 });
  }
  const settings = await updateSettings({ transferAlias, transferDiscount });
  return NextResponse.json({ settings });
}
