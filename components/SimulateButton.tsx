'use client';

import { useState } from 'react';

export function SimulateButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function simulate() {
    setLoading(true);
    setError('');
    const response = await fetch('/api/payments/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reservationId: id }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error || 'No se pudo simular el pago.');
      setLoading(false);
      return;
    }
    window.location.href = `/reserva/resultado?external_reference=${id}&demo=1`;
  }

  return (
    <div className="mt-6">
      <button type="button" className="btn" onClick={simulate} disabled={loading}>
        {loading ? 'Confirmando…' : 'Simular pago aprobado'}
      </button>
      {error && <p className="mt-2 text-sm text-rose-300">{error}</p>}
    </div>
  );
}
