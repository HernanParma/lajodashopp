'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { formatMoney } from '@/lib/format';
import type { ShopSettings } from '@/lib/types';

export function PaymentSettingsForm({ settings }: { settings: ShopSettings }) {
  const router = useRouter();
  const [alias, setAlias] = useState(settings.transferAlias);
  const [discount, setDiscount] = useState(String(settings.transferDiscount));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSaved(false);
    const response = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transferAlias: alias, transferDiscount: Number(discount) }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error || 'No se pudo guardar.');
      return;
    }
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 max-w-xl space-y-4 rounded-2xl border border-white/10 bg-panel p-5">
      <label>
        <span className="label">Alias para transferir</span>
        <input
          className="field"
          value={alias}
          maxLength={30}
          placeholder="la.jodas.shopp"
          onChange={(event) => setAlias(event.target.value)}
        />
      </label>
      <label>
        <span className="label">Descuento por transferencia (%)</span>
        <input
          className="field"
          type="number"
          min={0}
          max={90}
          value={discount}
          onChange={(event) => setDiscount(event.target.value)}
        />
      </label>
      <p className="text-sm text-mist">
        Si el alias está vacío, en la web solo se puede pagar con Mercado Pago. Con un descuento de {Number(discount) || 0}%, una reserva de {formatMoney(10000)} queda en {formatMoney(Math.round(10000 * (1 - (Number(discount) || 0) / 100)))}.
      </p>
      {error && <p className="text-sm text-rose-300">{error}</p>}
      {saved && <p className="text-sm text-emerald-300">Guardado.</p>}
      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Guardando…' : 'Guardar'}
      </button>
    </form>
  );
}
