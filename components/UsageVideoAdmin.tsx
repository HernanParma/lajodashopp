'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export function UsageVideoAdmin({ current }: { current: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch('/api/admin/video', { method: 'POST', body: new FormData(event.currentTarget) });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error || 'No se pudo subir el video.');
      return;
    }
    router.refresh();
  }

  async function remove() {
    if (!window.confirm('¿Quitar el video del sitio?')) return;
    setBusy(true);
    await fetch('/api/admin/video', { method: 'DELETE' });
    setBusy(false);
    router.refresh();
  }

  return (
    <section className="mt-12 rounded-2xl border border-white/10 bg-panel p-5">
      <h2 className="text-2xl">Video de uso</h2>
      <p className="mt-2 text-sm text-mist">Se muestra en el inicio. MP4, WebM o MOV, hasta 80 MB.</p>
      {current && (
        <video key={current} src={current} controls className="mt-4 max-h-80 w-full rounded-xl bg-black" />
      )}
      <form onSubmit={onSubmit} className="mt-4 flex flex-wrap items-center gap-3">
        <input name="file" type="file" accept="video/mp4,video/webm,video/quicktime" required className="text-sm text-mist" />
        <button type="submit" className="btn" disabled={busy}>
          {busy ? 'Subiendo…' : current ? 'Reemplazar' : 'Subir video'}
        </button>
        {current && (
          <button type="button" className="text-sm text-rose-300" onClick={remove}>
            Quitar
          </button>
        )}
      </form>
      {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
    </section>
  );
}
