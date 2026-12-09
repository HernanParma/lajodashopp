import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { readCostumeForm } from '@/lib/costume-input';
import { deleteCostume, getCostume, updateCostume } from '@/lib/db';
import { removeUpload } from '@/lib/uploads';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const current = await getCostume(params.id);
  if (!current) return NextResponse.json({ error: 'No existe el disfraz.' }, { status: 404 });
  const parsed = await readCostumeForm(await request.formData(), current);
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const costume = await updateCostume(params.id, parsed.value);
  return NextResponse.json({ costume });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const costume = await getCostume(params.id);
  if (!costume) return NextResponse.json({ error: 'No existe el disfraz.' }, { status: 404 });
  await deleteCostume(params.id);
  if (costume.image) await removeUpload(costume.image);
  return NextResponse.json({ ok: true });
}
