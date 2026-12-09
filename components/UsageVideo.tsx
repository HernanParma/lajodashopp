import fs from 'fs';
import path from 'path';

export function usageVideoSrc() {
  for (const ext of ['mp4', 'webm', 'mov']) {
    if (fs.existsSync(path.join(process.cwd(), 'public', 'videos', `uso.${ext}`))) return `/videos/uso.${ext}`;
  }
  return '';
}

export function UsageVideo() {
  const src = usageVideoSrc();
  if (!src) return null;

  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h2 className="text-4xl md:text-5xl">Cómo se usan</h2>
      <p className="mt-3 max-w-xl text-mist">Mirá cómo se pone y cómo se mueve el disfraz antes de alquilarlo o comprarlo.</p>
      <video src={src} controls playsInline className="mt-8 aspect-video w-full rounded-3xl bg-black object-contain" />
    </section>
  );
}
