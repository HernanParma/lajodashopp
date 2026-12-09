'use client';

import { useState } from 'react';

export function DeleteCostumeButton({ id, name }: { id: string; name: string }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function remove() {
    if (!window.confirm(`¿Quitar “${name}” del catálogo? Las reservas ya hechas conservan el nombre.`)) return;
    setLoading(true);
    setError('');
    const response = await fetch(`/api/admin/costumes/${id}`, { method: 'DELETE' });
    if (!response.ok) {
      setError('No se pudo quitar el disfraz.');
      setLoading(false);
      return;
    }
    window.location.href = '/admin/disfraces';
  }

  return (
    <div>
      <button type="button" onClick={remove} disabled={loading} className="text-sm text-rose-300 hover:text-rose-200">
        {loading ? 'Quitando…' : 'Quitar'}
      </button>
      {error && <p className="mt-1 text-xs text-rose-300">{error}</p>}
    </div>
  );
}
