import 'server-only';
import fs from 'fs/promises';
import path from 'path';

const allowed: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export async function saveImage(file: File) {
  if (file.size > 4 * 1024 * 1024) throw new Error('La imagen supera los 4 MB.');
  const ext = allowed[file.type];
  if (!ext) throw new Error('Usá una imagen JPG, PNG o WebP.');
  const dir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(dir, { recursive: true });
  const filename = `${crypto.randomUUID()}.${ext}`;
  await fs.writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${filename}`;
}

export async function saveUsageVideo(file: File) {
  const allowedVideo: Record<string, string> = {
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/quicktime': 'mov',
  };
  if (file.size > 80 * 1024 * 1024) throw new Error('El video supera los 80 MB.');
  const ext = allowedVideo[file.type];
  if (!ext) throw new Error('Usá un video MP4, WebM o MOV.');
  const dir = path.join(process.cwd(), 'public', 'videos');
  await fs.mkdir(dir, { recursive: true });
  const target = path.join(dir, `uso.${ext}`);
  await fs.writeFile(target, Buffer.from(await file.arrayBuffer()));
  for (const other of ['mp4', 'webm', 'mov']) {
    if (other !== ext) await fs.rm(path.join(dir, `uso.${other}`), { force: true });
  }
  return `/videos/uso.${ext}`;
}

export async function removeUpload(url: string) {
  if (!url.startsWith('/uploads/')) return;
  const name = path.basename(url);
  if (!name || name !== url.slice('/uploads/'.length)) return;
  await fs.rm(path.join(process.cwd(), 'public', 'uploads', name), { force: true });
}
