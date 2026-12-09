'use client';

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-16">
      <h1 className="text-3xl">No pudimos cargar esta sección.</h1>
      <button type="button" onClick={reset} className="btn mt-6">
        Reintentar
      </button>
    </div>
  );
}
