'use client';

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-4xl">Algo salió mal.</h1>
      <p className="mt-3 text-mist">No pudimos cargar esta página.</p>
      <button type="button" onClick={reset} className="btn mt-8">
        Reintentar
      </button>
    </main>
  );
}
