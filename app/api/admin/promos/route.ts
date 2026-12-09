import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { createPromo } from '@/lib/db';
import { readPromo } from '@/lib/promo-input';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const parsed = readPromo((await request.json().catch(() => null)) || {});
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const promo = await createPromo(parsed.value);
  return NextResponse.json({ promo });
}
