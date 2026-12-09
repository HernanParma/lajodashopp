'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatMoney } from '@/lib/format';
import { billRental, type PromoRule } from '@/lib/promos';

export type WalkInCostume = {
  id: string;
  name: string;
  rentalPrice: number;
  salePrice: number;
};

export function WalkInForm({ costumes, today, promos }: { costumes: WalkInCostume[]; today: string; promos: PromoRule[] }) {
  const router = useRouter();
  const [kind, setKind] = useState<'rental' | 'sale'>('rental');
  const [costumeId, setCostumeId] = useState(costumes[0]?.id || '');
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(today);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const costume = costumes.find((item) => item.id === costumeId) || costumes[0];
  const pricing = useMemo(() => billRental(start, end, promos), [start, end, promos]);
  const days = kind === 'sale' ? 0 : pricing.billedDays;
  const total = kind === 'sale' ? costume?.salePrice || 0 : days * (costume?.rentalPrice || 0);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!costume || busy) return;
    if (kind === 'sale' && !costume.salePrice) {
      setError('Ese disfraz no tiene precio de venta.');
      return;
    }
    setBusy(true);
    setError('');
    setDone('');
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/admin/walk-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        costumeId: costume.id,
        kind,
        startDate: start,
        endDate: end,
        customerName: form.get('customerName'),
        email: form.get('email'),
        phone: form.get('phone'),
        notes: form.get('notes'),
      }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string; reservation?: { code: string } };
    setBusy(false);
    if (!response.ok || data.error) {
      setError(data.error || 'No se pudo guardar.');
      return;
    }
    setDone(`${data.reservation?.code || 'Listo'} quedó registrado como pago en efectivo.`);
    (event.target as HTMLFormElement).reset();
    router.refresh();
  }

  if (!costume) return null;

  return (
    <form id="presencial" onSubmit={onSubmit} className="mt-8 rounded-2xl border border-white/10 bg-panel p-5">
      <h2 className="text-2xl">Cargar presencial</h2>
      <p className="mt-2 text-sm text-mist">
        Para un alquiler o una venta en el local, cobrados en efectivo. Queda aprobado y ocupa una unidad.
      </p>
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => setKind('rental')}
          className={`rounded-full px-3 py-1.5 text-sm ${kind === 'rental' ? 'bg-cream text-ink' : 'border border-white/10 text-mist'}`}
        >
          Alquiler
        </button>
        <button
          type="button"
          onClick={() => setKind('sale')}
          className={`rounded-full px-3 py-1.5 text-sm ${kind === 'sale' ? 'bg-cream text-ink' : 'border border-white/10 text-mist'}`}
        >
          Venta
        </button>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label>
          <span className="label">Disfraz</span>
          <select name="costumeId" value={costumeId} onChange={(event) => setCostumeId(event.target.value)} className="field">
            {costumes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <p className="pb-3 text-sm text-mist">
            {kind === 'sale'
              ? 'Venta'
              : pricing.promoName && pricing.calendarDays > days
                ? `${pricing.calendarDays} días, se cobran ${days}`
                : days > 0
                  ? `${days} ${days === 1 ? 'día' : 'días'}`
                  : 'Fechas'}{' '}
            · {formatMoney(total)}
          </p>
        </div>
        {kind === 'rental' && (
          <>
            <label>
              <span className="label">Retiro</span>
              <input type="date" required value={start} onChange={(event) => {
                const value = event.target.value;
                setStart(value);
                if (end < value) setEnd(value);
              }} className="field" />
            </label>
            <label>
              <span className="label">Devolución</span>
              <input type="date" required min={start} value={end} onChange={(event) => setEnd(event.target.value)} className="field" />
            </label>
          </>
        )}
        <label>
          <span className="label">Nombre</span>
          <input name="customerName" required maxLength={80} className="field" placeholder="Nombre y apellido" />
        </label>
        <label>
          <span className="label">Teléfono</span>
          <input name="phone" type="tel" required maxLength={30} className="field" placeholder="11 5555 5555" />
        </label>
        <label className="md:col-span-2">
          <span className="label">Email, si lo tiene</span>
          <input name="email" type="email" maxLength={120} className="field" placeholder="Opcional" />
        </label>
        <label className="md:col-span-2">
          <span className="label">Notas</span>
          <textarea name="notes" maxLength={400} className="field min-h-20 resize-y" placeholder="Seña, horario de retiro, alguna aclaración." />
        </label>
      </div>
      {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
      {done && <p className="mt-4 text-sm text-emerald-300">{done}</p>}
      <button type="submit" className="btn mt-5" disabled={busy}>
        {busy ? 'Guardando…' : 'Registrar efectivo'}
      </button>
    </form>
  );
}
