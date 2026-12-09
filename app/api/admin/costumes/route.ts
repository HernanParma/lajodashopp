import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { readCostumeForm } from '@/lib/costume-input';
import { createCostume } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const parsed = await readCostumeForm(await request.formData());
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const costume = await createCostume(parsed.value);
  return NextResponse.json({ costume });
}
