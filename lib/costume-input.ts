import 'server-only';
import { isArt } from './arts';
import { safeImage } from './images';
import type { Costume, CostumeInput } from './types';
import { removeUpload, saveImage } from './uploads';

export async function readCostumeForm(form: FormData, current?: Costume) {
  const name = String(form.get('name') || '').trim().replace(/\s+/g, ' ');
  const category = String(form.get('category') || '').trim();
  const description = String(form.get('description') || '').trim();
  const rentalPrice = Math.round(Number(form.get('rentalPrice')));
  const saleRaw = String(form.get('salePrice') || '').trim();
  const salePrice = saleRaw === '' ? 0 : Math.round(Number(saleRaw));
  const units = Math.round(Number(form.get('units')));
  const artRaw = String(form.get('art') || 'generic');
  const details = String(form.get('details') || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8);

  if (name.length < 2 || name.length > 80) return { error: 'El nombre tiene que tener entre 2 y 80 caracteres.' };
  if (category.length < 2 || category.length > 40) return { error: 'Indicá una categoría.' };
  if (description.length < 10 || description.length > 800) {
    return { error: 'La descripción tiene que tener entre 10 y 800 caracteres.' };
  }
  if (!Number.isFinite(rentalPrice) || rentalPrice < 1000 || rentalPrice > 5_000_000) {
    return { error: 'El precio por día tiene que estar entre $ 1.000 y $ 5.000.000.' };
  }
  if (!Number.isFinite(salePrice) || (salePrice !== 0 && (salePrice < 1000 || salePrice > 5_000_000))) {
    return { error: 'El precio de venta tiene que estar entre $ 1.000 y $ 5.000.000, o quedar vacío si no se vende.' };
  }
  if (!Number.isFinite(units) || units < 1 || units > 20) {
    return { error: 'Las unidades tienen que ser un número entre 1 y 20.' };
  }
  if (details.some((line) => line.length > 80)) return { error: 'Cada detalle puede tener hasta 80 caracteres.' };

  let image = current?.image || '';
  const file = form.get('file');
  const imageUrl = String(form.get('imageUrl') || '').trim();
  const clear = form.get('clearImage') === 'on';

  try {
    if (file instanceof File && file.size > 0) {
      const next = await saveImage(file);
      if (current?.image && current.image !== next) await removeUpload(current.image);
      image = next;
    } else if (imageUrl) {
      const safe = safeImage(imageUrl);
      if (!safe) return { error: 'La URL de la imagen tiene que empezar con https://.' };
      image = safe;
    } else if (clear) {
      if (current?.image) await removeUpload(current.image);
      image = '';
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'No se pudo guardar la imagen.' };
  }

  const value: CostumeInput = {
    name,
    category,
    description,
    rentalPrice,
    salePrice,
    units,
    details,
    art: isArt(artRaw) ? artRaw : 'generic',
    image,
    featured: form.get('featured') === 'on',
    active: form.get('active') === 'on',
  };
  return { value };
}
