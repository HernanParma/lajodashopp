import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { getSession } from '@/lib/auth';
import { saveUsageVideo } from '@/lib/uploads';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Elegí un video.' }, { status: 400 });
  }
  try {
    const url = await saveUsageVideo(file);
    return NextResponse.json({ url });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'No se pudo guardar el video.' }, { status: 400 });
  }
}

export async function DELETE() {
  if (!getSession()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const dir = path.join(process.cwd(), 'public', 'videos');
  await Promise.all(['mp4', 'webm', 'mov'].map((ext) => fs.rm(path.join(dir, `uso.${ext}`), { force: true })));
  return NextResponse.json({ ok: true });
}
