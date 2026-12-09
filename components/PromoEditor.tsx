'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { WEEKDAYS, blockLength, weekdayLabel } from '@/lib/promos';
import type { Promo } from '@/lib/types';

const empty = { name: '', active: true, startWeekday: 5, endWeekday: 1, chargeDays: 3 };

export function PromoEditor({ promos }: { promos: Promo[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState(empty);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  async function save(id: string | null, value: typeof empty) {
    setBusy(id || 'new');
    setError('');
    const response = await fetch(id ? `/api/admin/promos/${id}` : '/api/admin/promos', {
      method: id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(value),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy('');
    if (!response.ok) {
      setError(data.error || 'No se pudo guardar la promo.');
      return;
    }
    if (!id) setDraft(empty);
    router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm('¿Quitar esta promo?')) return;
    setBusy(id);
    await fetch(`/api/admin/promos/${id}`, { method: 'DELETE' });
    setBusy('');
    router.refresh();
  }

  return (
    <div className="mt-8 space-y-4">
      {promos.map((promo) => (
        <PromoCard key={promo.id} promo={promo} busy={busy === promo.id} onSave={(value) => save(promo.id, value)} onDelete={() => remove(promo.id)} />
      ))}
      <div className="rounded-2xl border border-dashed border-white/15 p-4">
        <h2 className="text-xl">Nueva promo</h2>
        <PromoFields value={draft} onChange={setDraft} />
        {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
        <button type="button" className="btn mt-4" disabled={busy === 'new'} onClick={() => save(null, draft)}>
          {busy === 'new' ? 'Guardando…' : 'Crear promo'}
        </button>
      </div>
    </div>
  );
}

function PromoCard({
  promo,
  busy,
  onSave,
  onDelete,
}: {
  promo: Promo;
  busy: boolean;
  onSave: (value: typeof empty) => void;
  onDelete: () => void;
}) {
  const [value, setValue] = useState({
    name: promo.name,
    active: promo.active,
    startWeekday: promo.startWeekday,
    endWeekday: promo.endWeekday,
    chargeDays: promo.chargeDays,
  });
  const length = blockLength(value.startWeekday, value.endWeekday);

  return (
    <form
      className="rounded-2xl border border-white/10 bg-panel p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(value);
      }}
    >
      <p className="text-sm text-mist">
        {weekdayLabel(promo.startWeekday)} a {weekdayLabel(promo.endWeekday)} · {length} días de calendario, se cobran {promo.chargeDays}
      </p>
      <PromoFields value={value} onChange={setValue} />
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="submit" className="btn" disabled={busy}>
          {busy ? 'Guardando…' : 'Guardar'}
        </button>
        <button type="button" className="text-sm text-rose-300" onClick={onDelete}>
          Quitar
        </button>
      </div>
    </form>
  );
}

function PromoFields({
  value,
  onChange,
}: {
  value: typeof empty;
  onChange: (value: typeof empty) => void;
}) {
  const length = blockLength(value.startWeekday, value.endWeekday);
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <label>
        <span className="label">Nombre</span>
        <input className="field" maxLength={60} value={value.name} onChange={(event) => onChange({ ...value, name: event.target.value })} />
      </label>
      <label className="flex items-end gap-2 pb-3 text-sm">
        <input type="checkbox" checked={value.active} onChange={(event) => onChange({ ...value, active: event.target.checked })} />
        Activa
      </label>
      <label>
        <span className="label">Desde</span>
        <select className="field" value={value.startWeekday} onChange={(event) => onChange({ ...value, startWeekday: Number(event.target.value) })}>
          {WEEKDAYS.map((day) => (
            <option key={day.id} value={day.id}>
              {day.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">Hasta</span>
        <select className="field" value={value.endWeekday} onChange={(event) => onChange({ ...value, endWeekday: Number(event.target.value) })}>
          {WEEKDAYS.map((day) => (
            <option key={day.id} value={day.id}>
              {day.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">Días que se cobran</span>
        <input
          className="field"
          type="number"
          min={1}
          max={length}
          value={value.chargeDays}
          onChange={(event) => onChange({ ...value, chargeDays: Number(event.target.value) })}
        />
      </label>
      <p className="self-end pb-3 text-sm text-mist">
        El tramo tiene {length} {length === 1 ? 'día' : 'días'}.
      </p>
    </div>
  );
}
