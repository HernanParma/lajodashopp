'use client';

import { useState } from 'react';
import { ARTS, CATEGORIES } from '@/lib/arts';

export type FormInitial = {
  id?: string;
  name: string;
  category: string;
  description: string;
  rentalPrice: number;
  salePrice: number;
  units: number;
  detailsText: string;
  featured: boolean;
  active: boolean;
  art: string;
  image: string;
};

export function CostumeForm({ initial }: { initial: FormInitial }) {
  const [preview, setPreview] = useState(initial.image);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const body = new FormData(event.currentTarget);
    const response = await fetch(initial.id ? `/api/admin/costumes/${initial.id}` : '/api/admin/costumes', {
      method: initial.id ? 'PATCH' : 'POST',
      body,
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error || 'No se pudo guardar.');
      setSaving(false);
      return;
    }
    window.location.href = '/admin/disfraces';
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <label>
          <span className="label">Nombre</span>
          <input name="name" required defaultValue={initial.name} maxLength={80} className="field" />
        </label>
        <label>
          <span className="label">Categoría</span>
          <input name="category" required list="categories" defaultValue={initial.category} maxLength={40} className="field" />
          <datalist id="categories">
            {CATEGORIES.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </label>
      </div>
      <label>
        <span className="label">Descripción</span>
        <textarea name="description" required defaultValue={initial.description} maxLength={800} className="field min-h-28 resize-y" />
      </label>
      <div className="grid gap-5 md:grid-cols-3">
        <label>
          <span className="label">Precio por día</span>
          <input name="rentalPrice" type="number" required min={1000} step={1} defaultValue={initial.rentalPrice} className="field" />
        </label>
        <label>
          <span className="label">Precio de venta</span>
          <input name="salePrice" type="number" min={0} step={1} defaultValue={initial.salePrice || ''} placeholder="Vacío si no se vende" className="field" />
        </label>
        <label>
          <span className="label">Unidades</span>
          <input name="units" type="number" required min={1} max={20} step={1} defaultValue={initial.units} className="field" />
        </label>
        <label>
          <span className="label">Ilustración</span>
          <select name="art" defaultValue={initial.art} className="field">
            {ARTS.map((art) => (
              <option key={art.id} value={art.id}>
                {art.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        <span className="label">Detalles, uno por línea</span>
        <textarea name="details" defaultValue={initial.detailsText} className="field min-h-24 resize-y" />
      </label>
      <div className="grid gap-5 md:grid-cols-2">
        <label>
          <span className="label">Foto</span>
          <input
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="block w-full text-sm text-mist file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-cream"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setPreview(URL.createObjectURL(file));
            }}
          />
        </label>
        <label>
          <span className="label">O una URL https</span>
          <input name="imageUrl" type="url" placeholder="https://" className="field" />
        </label>
      </div>
      {preview && (
        <img src={preview} alt="Vista previa" className="h-40 w-32 rounded-2xl object-cover" />
      )}
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="active" defaultChecked={initial.active} />
          Visible en el catálogo
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="featured" defaultChecked={initial.featured} />
          Destacado
        </label>
        {initial.image && (
          <label className="flex items-center gap-2">
            <input type="checkbox" name="clearImage" />
            Quitar foto
          </label>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-rose-300">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={saving}>
        {saving ? 'Guardando…' : initial.id ? 'Guardar cambios' : 'Agregar disfraz'}
      </button>
    </form>
  );
}
